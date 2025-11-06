const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const notificationController = require('../Controllers/notificationController');
const { protect } = require('../Middleware/authMiddleware');
const { validationResult } = require('express-validator');

// Validation middleware
const validateNotification = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation errors',
      errors: errors.array()
    });
  }
  next();
};

// Validation rules
const createNotificationValidation = [
  body('userId').isMongoId().withMessage('Valid user ID is required'),
  body('title').trim().isLength({ min: 1, max: 200 }).withMessage('Title is required and must be less than 200 characters'),
  body('message').trim().isLength({ min: 1, max: 1000 }).withMessage('Message is required and must be less than 1000 characters'),
  body('type').optional().isIn(['info', 'success', 'warning', 'error']).withMessage('Invalid notification type'),
  body('priority').optional().isIn(['low', 'medium', 'high']).withMessage('Invalid priority level'),
  body('category').optional().isIn(['system', 'booking', 'payment', 'maintenance', 'checkin', 'checkout']).withMessage('Invalid category')
];

const bulkReadValidation = [
  body('notificationIds').isArray({ min: 1 }).withMessage('notificationIds must be a non-empty array'),
  body('notificationIds.*').isMongoId().withMessage('Each notification ID must be valid')
];

// Routes
router.get('/', protect, notificationController.getNotifications);
router.get('/unread-count', protect, notificationController.getUnreadCount);
router.post('/', protect, createNotificationValidation, validateNotification, notificationController.createNotification);
router.put('/:id/read', protect, notificationController.markAsRead);
router.post('/bulk-read', protect, bulkReadValidation, validateNotification, notificationController.markBulkAsRead);
router.delete('/:id', protect, notificationController.deleteNotification);

module.exports = router;