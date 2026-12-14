const User = require('../models/User');
const Complaint = require('../models/Complaint');
const Notification = require('../models/Notification');
const ApiError = require('../utils/ApiError');
const { createNotification } = require('../services/notificationService');
const {
  buildComplaintQuery,
  findComplaintByIdentifier,
} = require('./complaintController');
const {
  COMPLAINT_CATEGORIES,
  COMPLAINT_PRIORITIES,
  COMPLAINT_STATUSES,
  USER_ROLES,
} = require('../config/constants');

const getAdminDashboard = async (req, res, next) => {
  try {
    const [
      totalCitizens,
      totalOfficials,
      totalAdmins,
      totalComplaints,
      pendingComplaints,
      assignedComplaints,
      inProgressComplaints,
      resolvedComplaints,
      rejectedComplaints,
      categoryAgg,
      priorityAgg,
      monthlyAgg,
      recentComplaints,
    ] = await Promise.all([
      User.countDocuments({ role: 'citizen' }),
      User.countDocuments({ role: 'official' }),
      User.countDocuments({ role: 'admin' }),
      Complaint.countDocuments(),
      Complaint.countDocuments({ status: 'Pending' }),
      Complaint.countDocuments({ status: 'Assigned' }),
      Complaint.countDocuments({ status: 'In Progress' }),
      Complaint.countDocuments({ status: 'Resolved' }),
      Complaint.countDocuments({ status: 'Rejected' }),
      Complaint.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
      ]),
      Complaint.aggregate([
        { $group: { _id: '$priority', count: { $sum: 1 } } },
      ]),
      Complaint.aggregate([
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' },
            },
            total: { $sum: 1 },
            resolved: {
              $sum: { $cond: [{ $eq: ['$status', 'Resolved'] }, 1, 0] },
            },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
        { $limit: 12 },
      ]),
      Complaint.find()
        .populate('citizen', 'name email phone')
        .populate('assignedTo', 'name email department ward')
        .sort({ createdAt: -1 })
        .limit(8),
    ]);

    const categoryMap = new Map(categoryAgg.map((c) => [c._id, c.count]));
    const categoryStats = COMPLAINT_CATEGORIES.map((cat) => ({
      category: cat,
      shortName: cat.split(' / ')[0].split(' and ')[0],
      count: categoryMap.get(cat) || 0,
    }));

    const priorityMap = new Map(priorityAgg.map((p) => [p._id, p.count]));
    const priorityStats = COMPLAINT_PRIORITIES.map((p) => ({
      priority: p,
      count: priorityMap.get(p) || 0,
    }));

    const monthNames = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
    ];
    const monthlyStats = monthlyAgg.map((m) => ({
      month: `${monthNames[m._id.month - 1]} ${m._id.year}`,
      total: m.total,
      resolved: m.resolved,
    }));

    const resolutionRate =
      totalComplaints > 0
        ? Math.round((resolvedComplaints / totalComplaints) * 100)
        : 0;

    // Build recent activity feed from recent complaints' latest statusHistory entries
    const recentActivity = recentComplaints.slice(0, 6).map((c) => {
      const latestHistory =
        c.statusHistory && c.statusHistory.length > 0
          ? c.statusHistory[c.statusHistory.length - 1]
          : null;
      return {
        complaintId: c.complaintId,
        title: c.title,
        status: c.status,
        note: latestHistory ? latestHistory.note : 'Complaint created',
        actor: latestHistory ? latestHistory.updatedByName : c.citizen?.name || 'Citizen',
        timestamp: latestHistory ? latestHistory.timestamp : c.updatedAt,
      };
    });

    res.status(200).json({
      success: true,
      stats: {
        totalCitizens,
        totalOfficials,
        totalAdmins,
        totalUsers: totalCitizens + totalOfficials + totalAdmins,
        totalComplaints,
        pendingComplaints,
        assignedComplaints,
        inProgressComplaints,
        resolvedComplaints,
        rejectedComplaints,
        resolutionRate,
      },
      categoryStats,
      priorityStats,
      monthlyStats,
      recentComplaints,
      recentActivity,
    });
  } catch (err) {
    next(err);
  }
};

const getAllUsers = async (req, res, next) => {
  try {
    const { role, search } = req.query;
    const filter = {};

    if (role && role !== 'All') {
      filter.role = role;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { name: regex },
        { email: regex },
        { phone: regex },
        { department: regex },
        { ward: regex },
      ];
    }

    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      User.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      users,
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

const createOfficial = async (req, res, next) => {
  try {
    const { name, email, password, phone, address, department, ward } = req.body;

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return next(new ApiError(409, 'A user with this email already exists.'));
    }

    const official = await User.create({
      name,
      email: email.toLowerCase().trim(),
      password,
      phone,
      address: address || 'BBMP Zonal Office, Bengaluru',
      department: department || 'BBMP Civic Works',
      ward: ward || 'Bengaluru Central',
      role: 'official',
    });

    res.status(201).json({
      success: true,
      message: 'Official account created successfully.',
      user: official,
    });
  } catch (err) {
    next(err);
  }
};

const updateUserRole = async (req, res, next) => {
  try {
    const { role, department, ward } = req.body;

    if (!USER_ROLES.includes(role)) {
      return next(new ApiError(400, 'Invalid role specified.'));
    }

    if (req.params.id === req.user._id.toString() && role !== 'admin') {
      return next(new ApiError(400, 'You cannot remove your own admin privileges.'));
    }

    const updates = { role };
    if (department !== undefined) updates.department = department;
    if (ward !== undefined) updates.ward = ward;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!user) {
      return next(new ApiError(404, 'User not found.'));
    }

    res.status(200).json({
      success: true,
      message: `User role updated to '${role}'.`,
      user,
    });
  } catch (err) {
    next(err);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return next(new ApiError(400, 'You cannot delete your own administrator account.'));
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return next(new ApiError(404, 'User not found.'));
    }

    if (user.role === 'official') {
      await Complaint.updateMany(
        { assignedTo: user._id },
        { $set: { assignedTo: null } }
      );
    }

    await Notification.deleteMany({ user: user._id });
    await User.findByIdAndDelete(user._id);

    res.status(200).json({
      success: true,
      message: `User '${user.name}' removed successfully.`,
    });
  } catch (err) {
    next(err);
  }
};

const getAdminComplaints = async (req, res, next) => {
  try {
    const baseFilter = {};
    if (req.query.assignedTo === 'unassigned') {
      baseFilter.assignedTo = null;
    } else if (req.query.assignedTo && req.query.assignedTo !== 'All') {
      baseFilter.assignedTo = req.query.assignedTo;
    }

    const filter = buildComplaintQuery(req.query, baseFilter);
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 15, 1), 100);
    const skip = (page - 1) * limit;

    const sortMap = {
      oldest: { createdAt: 1 },
      newest: { createdAt: -1 },
    };
    const sortObj = sortMap[req.query.sort] || { createdAt: -1 };

    const [complaints, total] = await Promise.all([
      Complaint.find(filter)
        .populate('citizen', 'name email phone')
        .populate('assignedTo', 'name email department ward')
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

const assignComplaint = async (req, res, next) => {
  try {
    const { officialId, note } = req.body;

    const complaint = await findComplaintByIdentifier(req.params.id);
    if (!complaint) {
      return next(new ApiError(404, 'Complaint not found.'));
    }

    const official = await User.findById(officialId);
    if (!official || official.role !== 'official') {
      return next(new ApiError(400, 'Target user must be a valid civic official.'));
    }

    complaint.assignedTo = official._id;
    if (complaint.status === 'Pending') {
      complaint.status = 'Assigned';
    }

    complaint.statusHistory.push({
      status: complaint.status,
      note:
        note ||
        `Assigned to ${official.name}${official.department ? ` (${official.department})` : ''}.`,
      updatedBy: req.user._id,
      updatedByName: req.user.name,
      updatedByRole: req.user.role,
      timestamp: new Date(),
    });

    await complaint.save();

    await Promise.all([
      createNotification({
        user: complaint.citizen._id,
        title: `Official Assigned to ${complaint.complaintId}`,
        message: `Your complaint has been assigned to ${official.name} (${official.department || 'BBMP'}).`,
        complaintId: complaint.complaintId,
        complaintRef: complaint._id,
      }),
      createNotification({
        user: official._id,
        title: `New Assignment: ${complaint.complaintId}`,
        message: `You have been assigned "${complaint.title}" at ${complaint.location} (${complaint.pincode}).`,
        complaintId: complaint.complaintId,
        complaintRef: complaint._id,
      }),
    ]);

    const populated = await findComplaintByIdentifier(complaint._id);

    res.status(200).json({
      success: true,
      message: `Complaint assigned to ${official.name}.`,
      complaint: populated,
    });
  } catch (err) {
    next(err);
  }
};

const updateComplaintPriority = async (req, res, next) => {
  try {
    const { priority } = req.body;
    if (!COMPLAINT_PRIORITIES.includes(priority)) {
      return next(new ApiError(400, 'Priority must be Low, Medium, High, or Critical.'));
    }

    const complaint = await findComplaintByIdentifier(req.params.id);
    if (!complaint) {
      return next(new ApiError(404, 'Complaint not found.'));
    }

    const oldPriority = complaint.priority;
    complaint.priority = priority;
    complaint.statusHistory.push({
      status: complaint.status,
      note: `Priority changed from ${oldPriority} to ${priority} by administrator.`,
      updatedBy: req.user._id,
      updatedByName: req.user.name,
      updatedByRole: req.user.role,
      timestamp: new Date(),
    });

    await complaint.save();

    const populated = await findComplaintByIdentifier(complaint._id);

    res.status(200).json({
      success: true,
      message: `Complaint priority updated to '${priority}'.`,
      complaint: populated,
    });
  } catch (err) {
    next(err);
  }
};

const adminUpdateComplaintStatus = async (req, res, next) => {
  try {
    const { status, resolutionNotes, note } = req.body;
    if (!COMPLAINT_STATUSES.includes(status)) {
      return next(new ApiError(400, 'Invalid complaint status.'));
    }

    const complaint = await findComplaintByIdentifier(req.params.id);
    if (!complaint) {
      return next(new ApiError(404, 'Complaint not found.'));
    }

    complaint.status = status;
    if (resolutionNotes !== undefined) {
      complaint.resolutionNotes = resolutionNotes;
    }

    complaint.statusHistory.push({
      status,
      note: note || resolutionNotes || `Status updated to ${status} by administrator.`,
      updatedBy: req.user._id,
      updatedByName: req.user.name,
      updatedByRole: req.user.role,
      timestamp: new Date(),
    });

    await complaint.save();

    await createNotification({
      user: complaint.citizen._id,
      title: `Complaint ${complaint.complaintId} Status Updated`,
      message: `Administrator updated status to '${status}'.`,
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
  getAdminDashboard,
  getAllUsers,
  createOfficial,
  updateUserRole,
  deleteUser,
  getAdminComplaints,
  assignComplaint,
  updateComplaintPriority,
  adminUpdateComplaintStatus,
};

