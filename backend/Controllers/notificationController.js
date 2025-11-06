const Notification = require('../Models/Notification');
const { validationResult } = require('express-validator');

// Get notifications for authenticated user
const getNotifications = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 20, type, isRead, priority } = req.query;

    const query = { userId };

    // Add filters
    if (type) query.type = type;
    if (isRead !== undefined) query.isRead = isRead === 'true';
    if (priority) query.priority = priority;

    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      sort: { createdAt: -1 },
      populate: [
        { path: 'metadata.relatedEntityId', select: 'name room_no confirmation_number' }
      ]
    };

    const notifications = await Notification.find(query)
      .sort(options.sort)
      .limit(options.limit)
      .skip((options.page - 1) * options.limit)
      .populate(options.populate);

    const total = await Notification.countDocuments(query);
    const unreadCount = await Notification.getUnreadCount(userId);

    res.json({
      success: true,
      data: notifications,
      pagination: {
        page: options.page,
        limit: options.limit,
        total,
        pages: Math.ceil(total / options.limit)
      },
      unreadCount
    });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch notifications',
      error: error.message
    });
  }
};

// Create new notification
const createNotification = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const { userId, title, message, type, priority, category, metadata } = req.body;

    // Only admins can create notifications for other users
    if (req.user.role !== 'admin' && req.user.id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to create notifications for other users'
      });
    }

    const notification = await Notification.createNotification({
      userId,
      title,
      message,
      type: type || 'info',
      priority: priority || 'medium',
      category: category || 'system',
      metadata
    });

    // Emit real-time notification via WebSocket
    if (global.io) {
      global.io.to(`user_${userId}`).emit('newNotification', {
        notification: notification.toObject(),
        unreadCount: await Notification.getUnreadCount(userId)
      });
    }

    res.status(201).json({
      success: true,
      data: notification,
      message: 'Notification created successfully'
    });
  } catch (error) {
    console.error('Error creating notification:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create notification',
      error: error.message
    });
  }
};

// Mark notification as read
const markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const notification = await Notification.findOne({ _id: id, userId });
    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    await notification.markAsRead();

    res.json({
      success: true,
      message: 'Notification marked as read'
    });
  } catch (error) {
    console.error('Error marking notification as read:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to mark notification as read',
      error: error.message
    });
  }
};

// Mark multiple notifications as read
const markBulkAsRead = async (req, res) => {
  try {
    const { notificationIds } = req.body;
    const userId = req.user.id;

    if (!Array.isArray(notificationIds) || notificationIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'notificationIds must be a non-empty array'
      });
    }

    const result = await Notification.updateMany(
      { _id: { $in: notificationIds }, userId },
      { isRead: true, updatedAt: new Date() }
    );

    res.json({
      success: true,
      message: `${result.modifiedCount} notifications marked as read`
    });
  } catch (error) {
    console.error('Error marking notifications as read:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to mark notifications as read',
      error: error.message
    });
  }
};

// Delete notification
const deleteNotification = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const notification = await Notification.findOneAndDelete({ _id: id, userId });
    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    res.json({
      success: true,
      message: 'Notification deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting notification:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete notification',
      error: error.message
    });
  }
};

// Get unread count
const getUnreadCount = async (req, res) => {
  try {
    const userId = req.user.id;
    const count = await Notification.getUnreadCount(userId);

    res.json({
      success: true,
      data: { unreadCount: count }
    });
  } catch (error) {
    console.error('Error getting unread count:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get unread count',
      error: error.message
    });
  }
};

// Create system notification (internal use)
const createSystemNotification = async (userId, title, message, options = {}) => {
  try {
    const notification = await Notification.createNotification({
      userId,
      title,
      message,
      type: options.type || 'info',
      priority: options.priority || 'medium',
      category: options.category || 'system',
      metadata: options.metadata || {}
    });

    // Emit real-time notification
    if (global.io) {
      global.io.to(`user_${userId}`).emit('newNotification', {
        notification: notification.toObject(),
        unreadCount: await Notification.getUnreadCount(userId)
      });
    }

    return notification;
  } catch (error) {
    console.error('Error creating system notification:', error);
    throw error;
  }
};

module.exports = {
  getNotifications,
  createNotification,
  markAsRead,
  markBulkAsRead,
  deleteNotification,
  getUnreadCount,
  createSystemNotification
};