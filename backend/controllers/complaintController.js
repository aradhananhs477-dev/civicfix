const mongoose = require('mongoose');
const Complaint = require('../models/Complaint');
const Notification = require('../models/Notification');
const ApiError = require('../utils/ApiError');
const generateComplaintId = require('../utils/generateComplaintId');
const { uploadImageFile } = require('../services/uploadService');
const { createNotification } = require('../services/notificationService');
const { COMPLAINT_STATUSES } = require('../config/constants');

const PRIORITY_WEIGHT = {
  Critical: 4,
  High: 3,
  Medium: 2,
  Low: 1,
};

const buildComplaintQuery = (queryParams, baseFilter = {}) => {
  const filter = { ...baseFilter };
  const { search, category, status, priority, pincode, location } = queryParams;

  if (category && category !== 'All') {
    filter.category = category;
  }
  if (status && status !== 'All') {
    filter.status = status;
  }
  if (priority && priority !== 'All') {
    filter.priority = priority;
  }
  if (pincode) {
    filter.pincode = { $regex: pincode.trim(), $options: 'i' };
  }
  if (location) {
    filter.location = { $regex: location.trim(), $options: 'i' };
  }
  if (search && search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [
      { complaintId: regex },
      { title: regex },
      { description: regex },
      { location: regex },
      { pincode: regex },
    ];
  }

  return filter;
};

const findComplaintByIdentifier = async (identifier) => {
  if (mongoose.Types.ObjectId.isValid(identifier)) {
    const byId = await Complaint.findById(identifier)
      .populate('citizen', 'name email phone address')
      .populate('assignedTo', 'name email phone department ward');
    if (byId) return byId;
  }

  return Complaint.findOne({ complaintId: identifier.toUpperCase().trim() })
    .populate('citizen', 'name email phone address')
    .populate('assignedTo', 'name email phone department ward');
};

const getPublicStats = async (req, res, next) => {
  try {
    const [total, resolved, inProgress, pending, categoryStats] = await Promise.all([
      Complaint.countDocuments(),
      Complaint.countDocuments({ status: 'Resolved' }),
      Complaint.countDocuments({ status: { $in: ['Assigned', 'In Progress'] } }),
      Complaint.countDocuments({ status: 'Pending' }),
      Complaint.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
    ]);

    const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 0;

    res.status(200).json({
      success: true,
      stats: {
        total,
        resolved,
        inProgress,
        pending,
        resolutionRate,
        categoryStats: categoryStats.map((c) => ({
          category: c._id,
          count: c.count,
        })),
      },
    });
  } catch (err) {
    next(err);
  }
};

const trackComplaintPublic = async (req, res, next) => {
  try {
    const { complaintId } = req.params;
    const complaint = await Complaint.findOne({
      complaintId: complaintId.toUpperCase().trim(),
    })
      .populate('assignedTo', 'name department ward')
      .select(
        'complaintId title category description image location pincode priority status statusHistory resolutionNotes assignedTo createdAt updatedAt'
      );

    if (!complaint) {
      return next(new ApiError(404, `No complaint found with ID '${complaintId.toUpperCase()}'.`));
    }

    res.status(200).json({
      success: true,
      complaint,
    });
  } catch (err) {
    next(err);
  }
};

const createComplaint = async (req, res, next) => {
  try {
    const { title, category, description, location, pincode, priority } = req.body;

    let imageUrl = '';
    if (req.file) {
      imageUrl = await uploadImageFile(req.file);
    }

    const complaintId = await generateComplaintId();

    const complaint = await Complaint.create({
      complaintId,
      title,
      category,
      description,
      image: imageUrl,
      location,
      pincode,
      priority: priority || 'Medium',
      citizen: req.user._id,
      status: 'Pending',
      statusHistory: [
        {
          status: 'Pending',
          note: 'Complaint submitted by citizen and awaiting review.',
          updatedBy: req.user._id,
          updatedByName: req.user.name,
          updatedByRole: req.user.role,
          timestamp: new Date(),
        },
      ],
    });

    await createNotification({
      user: req.user._id,
      title: 'Complaint Submitted',
      message: `Your complaint ${complaint.complaintId} ("${complaint.title}") has been registered under ${complaint.category}.`,
      complaintId: complaint.complaintId,
      complaintRef: complaint._id,
    });

    const populated = await Complaint.findById(complaint._id)
      .populate('citizen', 'name email phone')
      .populate('assignedTo', 'name email department ward');

    res.status(201).json({
      success: true,
      message: 'Complaint submitted successfully.',
      complaint: populated,
    });
  } catch (err) {
    next(err);
  }
};

const getComplaints = async (req, res, next) => {
  try {
    const baseFilter = {};
    if (req.user.role === 'citizen') {
      baseFilter.citizen = req.user._id;
    } else if (req.user.role === 'official') {
      baseFilter.assignedTo = req.user._id;
    }

    const filter = buildComplaintQuery(req.query, baseFilter);
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);
    const skip = (page - 1) * limit;
    const sortParam = req.query.sort || 'newest';

    let complaints;
    const total = await Complaint.countDocuments(filter);

    if (sortParam === 'priority_desc' || sortParam === 'priority_asc') {
      const allMatched = await Complaint.find(filter)
        .populate('citizen', 'name email phone')
        .populate('assignedTo', 'name email department ward')
        .lean();

      allMatched.sort((a, b) => {
        const diff = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
        if (diff !== 0) return sortParam === 'priority_desc' ? diff : -diff;
        return new Date(b.createdAt) - new Date(a.createdAt);
      });

      complaints = allMatched.slice(skip, skip + limit);
    } else {
      const sortObj = sortParam === 'oldest' ? { createdAt: 1 } : { createdAt: -1 };
      complaints = await Complaint.find(filter)
        .populate('citizen', 'name email phone')
        .populate('assignedTo', 'name email department ward')
        .sort(sortObj)
        .skip(skip)
        .limit(limit);
    }

    res.status(200).json({
      success: true,
      complaints,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (err) {
    next(err);
  }
};

const getComplaintById = async (req, res, next) => {
  try {
    const complaint = await findComplaintByIdentifier(req.params.id);

    if (!complaint) {
      return next(new ApiError(404, 'Complaint not found.'));
    }

    if (
      req.user.role === 'citizen' &&
      complaint.citizen._id.toString() !== req.user._id.toString()
    ) {
      return next(new ApiError(403, 'You are not authorized to view this complaint.'));
    }

    if (
      req.user.role === 'official' &&
      (!complaint.assignedTo ||
        complaint.assignedTo._id.toString() !== req.user._id.toString())
    ) {
      return next(new ApiError(403, 'You can only view complaints assigned to you.'));
    }

    res.status(200).json({
      success: true,
      complaint,
    });
  } catch (err) {
    next(err);
  }
};

const updateComplaint = async (req, res, next) => {
  try {
    const complaint = await findComplaintByIdentifier(req.params.id);

    if (!complaint) {
      return next(new ApiError(404, 'Complaint not found.'));
    }

    if (
      req.user.role === 'citizen' &&
      complaint.citizen._id.toString() !== req.user._id.toString()
    ) {
      return next(new ApiError(403, 'You are not authorized to edit this complaint.'));
    }

    if (req.user.role === 'official') {
      return next(new ApiError(403, 'Officials cannot edit citizen complaint details.'));
    }

    if (req.user.role === 'citizen' && complaint.status !== 'Pending') {
      return next(
        new ApiError(
          400,
          `Complaint cannot be edited once its status is '${complaint.status}'. Only Pending complaints can be modified.`
        )
      );
    }

    const { title, category, description, location, pincode, priority } = req.body;

    if (title !== undefined) complaint.title = title;
    if (category !== undefined) complaint.category = category;
    if (description !== undefined) complaint.description = description;
    if (location !== undefined) complaint.location = location;
    if (pincode !== undefined) complaint.pincode = pincode;
    if (priority !== undefined) complaint.priority = priority;

    if (req.file) {
      complaint.image = await uploadImageFile(req.file);
    }

    complaint.statusHistory.push({
      status: complaint.status,
      note: 'Complaint details updated by citizen.',
      updatedBy: req.user._id,
      updatedByName: req.user.name,
      updatedByRole: req.user.role,
      timestamp: new Date(),
    });

    await complaint.save();

    const populated = await findComplaintByIdentifier(complaint._id);

    res.status(200).json({
      success: true,
      message: 'Complaint updated successfully.',
      complaint: populated,
    });
  } catch (err) {
    next(err);
  }
};

const deleteComplaint = async (req, res, next) => {
  try {
    const complaint = await findComplaintByIdentifier(req.params.id);

    if (!complaint) {
      return next(new ApiError(404, 'Complaint not found.'));
    }

    if (req.user.role === 'official') {
      return next(new ApiError(403, 'Officials are not allowed to delete complaints.'));
    }

    if (req.user.role === 'citizen') {
      if (complaint.citizen._id.toString() !== req.user._id.toString()) {
        return next(new ApiError(403, 'You are not authorized to delete this complaint.'));
      }
      if (complaint.status !== 'Pending') {
        return next(
          new ApiError(
            400,
            `Cannot delete complaint with status '${complaint.status}'. Only Pending complaints can be withdrawn.`
          )
        );
      }
    }

    await Notification.deleteMany({ complaintRef: complaint._id });
    await Complaint.findByIdAndDelete(complaint._id);

    res.status(200).json({
      success: true,
      message: `Complaint ${complaint.complaintId} deleted successfully.`,
    });
  } catch (err) {
    next(err);
  }
};

const updateComplaintStatus = async (req, res, next) => {
  try {
    const { status, resolutionNotes, note } = req.body;

    if (!COMPLAINT_STATUSES.includes(status)) {
      return next(new ApiError(400, 'Invalid complaint status provided.'));
    }

    const complaint = await findComplaintByIdentifier(req.params.id);
    if (!complaint) {
      return next(new ApiError(404, 'Complaint not found.'));
    }

    if (req.user.role === 'citizen') {
      return next(new ApiError(403, 'Citizens cannot change complaint status.'));
    }

    if (
      req.user.role === 'official' &&
      (!complaint.assignedTo ||
        complaint.assignedTo._id.toString() !== req.user._id.toString())
    ) {
      return next(
        new ApiError(403, 'You can only update the status of complaints assigned to you.')
      );
    }

    complaint.status = status;
    if (resolutionNotes !== undefined) {
      complaint.resolutionNotes = resolutionNotes;
    }

    const historyNote =
      note ||
      resolutionNotes ||
      `Status updated to ${status} by ${req.user.name}.`;

    complaint.statusHistory.push({
      status,
      note: historyNote,
      updatedBy: req.user._id,
      updatedByName: req.user.name,
      updatedByRole: req.user.role,
      timestamp: new Date(),
    });

    await complaint.save();

    await createNotification({
      user: complaint.citizen._id,
      title: `Complaint ${complaint.complaintId} Updated`,
      message: `Status changed to '${status}'. ${
        resolutionNotes ? `Note: ${resolutionNotes}` : ''
      }`.trim(),
      complaintId: complaint.complaintId,
      complaintRef: complaint._id,
    });

    const populated = await findComplaintByIdentifier(complaint._id);

    res.status(200).json({
      success: true,
      message: `Complaint status updated to '${status}'.`,
      complaint: populated,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  buildComplaintQuery,
  findComplaintByIdentifier,
  getPublicStats,
  trackComplaintPublic,
  createComplaint,
  getComplaints,
  getComplaintById,
  updateComplaint,
  deleteComplaint,
  updateComplaintStatus,
};

