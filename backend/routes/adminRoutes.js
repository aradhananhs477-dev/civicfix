const express = require('express');
const { body } = require('express-validator');
const {
  getAdminDashboard,
  getAllUsers,
  createOfficial,
  updateUserRole,
  deleteUser,
  getAdminComplaints,
  assignComplaint,
  updateComplaintPriority,
  adminUpdateComplaintStatus,
} = require('../controllers/adminController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateMiddleware');
const {
  COMPLAINT_PRIORITIES,
  COMPLAINT_STATUSES,
  USER_ROLES,
} = require('../config/constants');

const router = express.Router();

router.use(protect, authorizeRoles('admin'));

router.get('/dashboard', getAdminDashboard);
router.get('/users', getAllUsers);

router.post(
  '/officials',
  [
    body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Name is required'),
    body('email').trim().isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters'),
    body('phone')
      .trim()
      .matches(/^[0-9+\-\s()]{8,16}$/)
      .withMessage('Valid phone number is required'),
    body('department').optional().trim().isLength({ max: 100 }),
    body('ward').optional().trim().isLength({ max: 100 }),
  ],
  validateRequest,
  createOfficial
);

router.patch(
  '/users/:id/role',
  [body('role').isIn(USER_ROLES).withMessage('Valid role is required')],
  validateRequest,
  updateUserRole
);

router.delete('/users/:id', deleteUser);

router.get('/complaints', getAdminComplaints);

router.patch(
  '/complaints/:id/assign',
  [
    body('officialId').isMongoId().withMessage('Valid official ID is required'),
    body('note').optional().trim().isLength({ max: 500 }),
  ],
  validateRequest,
  assignComplaint
);

router.patch(
  '/complaints/:id/priority',
  [body('priority').isIn(COMPLAINT_PRIORITIES).withMessage('Valid priority is required')],
  validateRequest,
  updateComplaintPriority
);

router.patch(
  '/complaints/:id/status',
  [
    body('status').isIn(COMPLAINT_STATUSES).withMessage('Valid status is required'),
    body('resolutionNotes').optional().trim().isLength({ max: 1000 }),
    body('note').optional().trim().isLength({ max: 500 }),
  ],
  validateRequest,
  adminUpdateComplaintStatus
);

module.exports = router;

