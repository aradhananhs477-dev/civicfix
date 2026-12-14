const Complaint = require('../models/Complaint');

const generateComplaintId = async () => {
  const year = new Date().getFullYear();
  const prefix = `CFX-${year}-`;

  const latest = await Complaint.findOne({
    complaintId: { $regex: `^${prefix}` },
  })
    .sort({ complaintId: -1 })
    .select('complaintId')
    .lean();

  let nextNumber = 1;
  if (latest && latest.complaintId) {
    const parts = latest.complaintId.split('-');
    const parsed = parseInt(parts[parts.length - 1], 10);
    if (!Number.isNaN(parsed)) {
      nextNumber = parsed + 1;
    }
  }

  return `${prefix}${String(nextNumber).padStart(4, '0')}`;
};

module.exports = generateComplaintId;

