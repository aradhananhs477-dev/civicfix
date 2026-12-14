const express = require('express');
const { body } = require('express-validator');
const {
  getOfficialDashboard,
  getOfficialComplaints,
  officialUpdateComplaintStatus,
} = require('../controllers/officialController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateMiddleware');
const { COMPLAINT_STATUSES } = require('../config/constants');

const router = express.Router();

router.use(protect, authorizeRoles('official'));

router.get('/dashboard', getOfficialDashboard);
router.get('/complaints', getOfficialComplaints);

router.patch(
  '/complaints/:id/status',
  [
    body('status').isIn(COMPLAINT_STATUSES).withMessage('Valid status is required'),
    body('resolutionNotes').optional().trim().isLength({ max: 1000 }),
    body('note').optional().trim().isLength({ max: 500 }),
  ],
  validateRequest,
  officialUpdateComplaintStatus
);

module.exports = router;

