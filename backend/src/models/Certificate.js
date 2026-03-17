const mongoose = require('mongoose');

const certificateSchema = new mongoose.Schema(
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
    certificateId: {
      type: String,
      required: true,
      unique: true,
    },
    studentName: {
      type: String,
      required: true,
    },
    batchName: {
      type: String,
      required: true,
    },
    duration: {
      type: String,
      required: true,
    },
    issueDate: {
      type: Date,
      default: Date.now,
    },
    pdfUrl: {
      type: String,
    },
    isEligible: {
      type: Boolean,
      default: false,
    },
    attendanceDays: {
      type: Number,
    },
    tasksCompleted: {
      type: Boolean,
    },
    generatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
    },
  },
  {
    timestamps: true,
  }
);

certificateSchema.index({ student: 1, batch: 1 }, { unique: true });

module.exports = mongoose.model('Certificate', certificateSchema);
