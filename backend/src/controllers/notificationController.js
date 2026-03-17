const Notification = require('../models/Notification');
const Student = require('../models/Student');
const ApiResponse = require('../utils/apiResponse');

exports.createNotification = async (req, res, next) => {
  try {
    const { title, message, type, batchId, recipientIds, broadcastToAll } = req.body;

    let recipients = [];

    if (broadcastToAll && batchId) {
      const students = await Student.find({ batch: batchId, isActive: true });
      recipients = students.map((s) => ({ user: s._id }));
    } else if (recipientIds) {
      recipients = recipientIds.map((id) => ({ user: id }));
    }

    const notification = await Notification.create({
      title,
      message,
      type,
      recipients,
      batch: batchId,
      broadcastToAll: broadcastToAll || false,
      createdBy: req.user._id,
    });

    ApiResponse.success(res, notification, 'Notification created successfully', 201);
  } catch (error) {
    next(error);
  }
};

exports.getMyNotifications = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, unreadOnly } = req.query;

    const matchConditions = {
      'recipients.user': req.user._id,
    };

    if (unreadOnly === 'true') {
      matchConditions['recipients.read'] = false;
    }

    const total = await Notification.countDocuments(matchConditions);

    const notifications = await Notification.find(matchConditions)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit, 10));

    const unreadCount = await Notification.countDocuments({
      'recipients.user': req.user._id,
      'recipients.read': false,
    });

    ApiResponse.success(res, {
      notifications,
      unreadCount,
      pagination: {
        page: parseInt(page, 10),
        limit: parseInt(limit, 10),
        total,
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.markAsRead = async (req, res, next) => {
  try {
    const { notificationId } = req.params;

    await Notification.updateOne(
      { _id: notificationId, 'recipients.user': req.user._id },
      {
        $set: {
          'recipients.$.read': true,
          'recipients.$.readAt': new Date(),
        },
      }
    );

    ApiResponse.success(res, null, 'Notification marked as read');
  } catch (error) {
    next(error);
  }
};

exports.markAllAsRead = async (req, res, next) => {
  try {
    await Notification.updateMany(
      { 'recipients.user': req.user._id, 'recipients.read': false },
      {
        $set: {
          'recipients.$[elem].read': true,
          'recipients.$[elem].readAt': new Date(),
        },
      },
      { arrayFilters: [{ 'elem.user': req.user._id }] }
    );

    ApiResponse.success(res, null, 'All notifications marked as read');
  } catch (error) {
    next(error);
  }
};
