const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ['task_reminder', 'holiday_alert', 'admin_announcement', 'system', 'attendance_alert'],
      required: true,
    },
    recipients: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          refPath: 'recipientModel',
        },
        read: {
          type: Boolean,
          default: false,
        },
        readAt: Date,
      },
    ],
    recipientModel: {
      type: String,
      enum: ['Student', 'Admin'],
      default: 'Student',
    },
    batch: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Batch',
    },
    broadcastToAll: {
      type: Boolean,
      default: false,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
    },
    expiresAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

notificationSchema.index({ 'recipients.user': 1, createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
