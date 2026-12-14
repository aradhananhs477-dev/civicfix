const express = require('express');
const { body } = require('express-validator');
const {
  register,
  login,
  getMe,
  updateProfile,
  forgotPassword,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { authLimiter } = require('../middleware/rateLimiter');
const validateRequest = require('../middleware/validateMiddleware');

const router = express.Router();

router.post(
  '/register',
  authLimiter,
  [
    body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2–80 characters'),
    body('email').trim().isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters'),
    body('phone')
      .trim()
      .matches(/^[0-9+\-\s()]{8,16}$/)
      .withMessage('Valid phone number is required'),
    body('address').optional().trim().isLength({ max: 250 }),
  ],
  validateRequest,
  register
);

router.post(
  '/login',
  authLimiter,
  [
    body('email').trim().isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  validateRequest,
  login
);

router.post(
  '/forgot-password',
  authLimiter,
  [body('email').trim().isEmail().normalizeEmail().withMessage('Valid email is required')],
  validateRequest,
  forgotPassword
);

router.get('/me', protect, getMe);

router.put(
  '/profile',
  protect,
  [
    body('name').optional().trim().isLength({ min: 2, max: 80 }),
    body('phone')
      .optional()
      .trim()
      .matches(/^[0-9+\-\s()]{8,16}$/)
      .withMessage('Valid phone number is required'),
    body('address').optional().trim().isLength({ max: 250 }),
  ],
  validateRequest,
  updateProfile
);

module.exports = router;

