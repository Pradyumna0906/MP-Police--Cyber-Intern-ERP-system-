const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    batch: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Batch',
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ['present', 'absent', 'holiday', 'admin_override'],
      default: 'present',
    },
    loginTime: {
      type: Date,
    },
    logoutTime: {
      type: Date,
    },
    ipAddress: {
      type: String,
    },
    adminOverride: {
      type: Boolean,
      default: false,
    },
    overrideBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
    },
    overrideReason: {
      type: String,
    },
    isHoliday: {
      type: Boolean,
      default: false,
    },
    holidayName: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

attendanceSchema.index({ student: 1, date: 1 }, { unique: true });
attendanceSchema.index({ batch: 1, date: 1 });

module.exports = mongoose.model('Attendance', attendanceSchema);
