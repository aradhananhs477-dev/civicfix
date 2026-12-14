const express = require('express');
const { body } = require('express-validator');
const {
  getPublicStats,
  trackComplaintPublic,
  createComplaint,
  getComplaints,
  getComplaintById,
  updateComplaint,
  deleteComplaint,
  updateComplaintStatus,
} = require('../controllers/complaintController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');
const validateRequest = require('../middleware/validateMiddleware');
const {
  COMPLAINT_CATEGORIES,
  COMPLAINT_PRIORITIES,
  COMPLAINT_STATUSES,
} = require('../config/constants');

const router = express.Router();

// Public routes for landing page stats & public complaint tracking
router.get('/public-stats', getPublicStats);
router.get('/track/:complaintId', trackComplaintPublic);

// Protected complaint routes
router.use(protect);

router.post(
  '/',
  upload.single('image'),
  [
    body('title')
      .trim()
      .isLength({ min: 5, max: 140 })
      .withMessage('Title must be between 5 and 140 characters'),
    body('category')
      .isIn(COMPLAINT_CATEGORIES)
      .withMessage('Please select a valid civic complaint category'),
    body('description')
      .trim()
      .isLength({ min: 15, max: 2000 })
      .withMessage('Description must be between 15 and 2000 characters'),
    body('location')
      .trim()
      .isLength({ min: 3, max: 200 })
      .withMessage('Location/area must be at least 3 characters'),
    body('pincode')
      .trim()
      .matches(/^[1-9][0-9]{5}$/)
      .withMessage('PIN code must be a valid 6-digit code (e.g., 560001)'),
    body('priority')
      .optional()
      .isIn(COMPLAINT_PRIORITIES)
      .withMessage('Invalid priority value'),
  ],
  validateRequest,
  createComplaint
);

router.get('/', getComplaints);
router.get('/:id', getComplaintById);

router.put(
  '/:id',
  upload.single('image'),
  [
    body('title').optional().trim().isLength({ min: 5, max: 140 }),
    body('category').optional().isIn(COMPLAINT_CATEGORIES),
    body('description').optional().trim().isLength({ min: 15, max: 2000 }),
    body('location').optional().trim().isLength({ min: 3, max: 200 }),
    body('pincode')
      .optional()
      .trim()
      .matches(/^[1-9][0-9]{5}$/)
      .withMessage('PIN code must be a valid 6-digit code'),
    body('priority').optional().isIn(COMPLAINT_PRIORITIES),
  ],
  validateRequest,
  updateComplaint
);

router.delete('/:id', deleteComplaint);

router.patch(
  '/:id/status',
  authorizeRoles('official', 'admin'),
  [
    body('status').isIn(COMPLAINT_STATUSES).withMessage('Valid status is required'),
    body('resolutionNotes').optional().trim().isLength({ max: 1000 }),
    body('note').optional().trim().isLength({ max: 500 }),
  ],
  validateRequest,
  updateComplaintStatus
);

module.exports = router;

