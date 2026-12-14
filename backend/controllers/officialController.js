const Complaint = require('../models/Complaint');
const ApiError = require('../utils/ApiError');
const { createNotification } = require('../services/notificationService');
const {
  buildComplaintQuery,
  findComplaintByIdentifier,
} = require('./complaintController');
const { COMPLAINT_STATUSES } = require('../config/constants');

const getOfficialDashboard = async (req, res, next) => {
  try {
    const officialId = req.user._id;

    const [
      totalAssigned,
      pendingTasks,
      inProgressTasks,
      resolvedTasks,
      rejectedTasks,
      recentComplaints,
    ] = await Promise.all([
      Complaint.countDocuments({ assignedTo: officialId }),
      Complaint.countDocuments({
        assignedTo: officialId,
        status: { $in: ['Pending', 'Assigned'] },
      }),
      Complaint.countDocuments({ assignedTo: officialId, status: 'In Progress' }),
      Complaint.countDocuments({ assignedTo: officialId, status: 'Resolved' }),
      Complaint.countDocuments({ assignedTo: officialId, status: 'Rejected' }),
      Complaint.find({ assignedTo: officialId })
        .populate('citizen', 'name phone')
        .sort({ updatedAt: -1 })
        .limit(8),
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalAssigned,
        pendingTasks,
        inProgressTasks,
        resolvedTasks,
        rejectedTasks,
      },
      recentComplaints,
    });
  } catch (err) {
    next(err);
  }
};

const getOfficialComplaints = async (req, res, next) => {
  try {
    const filter = buildComplaintQuery(req.query, { assignedTo: req.user._id });
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 12, 1), 100);
    const skip = (page - 1) * limit;

    const sortObj = req.query.sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 };

    const [complaints, total] = await Promise.all([
      Complaint.find(filter)
        .populate('citizen', 'name phone address')
        .populate('assignedTo', 'name department ward')
        .sort(sortObj)
        .skip(skip)
        .limit(limit),
      Complaint.countDocuments(filter),
    ]);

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

const officialUpdateComplaintStatus = async (req, res, next) => {
  try {
    const { status, resolutionNotes, note } = req.body;

    if (!COMPLAINT_STATUSES.includes(status)) {
      return next(new ApiError(400, 'Invalid complaint status provided.'));
    }

    const complaint = await findComplaintByIdentifier(req.params.id);
    if (!complaint) {
      return next(new ApiError(404, 'Complaint not found.'));
    }

    if (
      !complaint.assignedTo ||
      complaint.assignedTo._id.toString() !== req.user._id.toString()
    ) {
      return next(
        new ApiError(403, 'Access denied. You can only update complaints assigned to you.')
      );
    }

    complaint.status = status;
    if (resolutionNotes !== undefined) {
      complaint.resolutionNotes = resolutionNotes;
    }

    const progressNote =
      note ||
      resolutionNotes ||
      `Status updated to '${status}' by ${req.user.name}.`;

    complaint.statusHistory.push({
      status,
      note: progressNote,
      updatedBy: req.user._id,
      updatedByName: req.user.name,
      updatedByRole: req.user.role,
      timestamp: new Date(),
    });

    await complaint.save();

    await createNotification({
      user: complaint.citizen._id,
      title: `Update on ${complaint.complaintId}`,
      message: `${req.user.name} updated status to '${status}'. ${
        resolutionNotes ? `Remarks: ${resolutionNotes}` : ''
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
  getOfficialDashboard,
  getOfficialComplaints,
  officialUpdateComplaintStatus,
};

