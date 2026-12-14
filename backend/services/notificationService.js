const Notification = require('../models/Notification');

const createNotification = async ({
  user,
  title,
  message,
  complaintId = '',
  complaintRef = null,
}) => {
  if (!user) return null;

  return Notification.create({
    user,
    title,
    message,
    complaintId,
    complaintRef,
  });
};

module.exports = {
  createNotification,
};

