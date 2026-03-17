const mongoose = require('mongoose');

const presentationSchema = new mongoose.Schema(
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
    submission: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Submission',
    },
    title: {
      type: String,
      required: [true, 'Presentation title is required'],
      trim: true,
    },
    projectSummary: {
      type: String,
      required: true,
    },
    file: {
      filename: String,
      url: String,
      mimeType: String,
      size: Number,
    },
    status: {
      type: String,
      enum: ['submitted', 'under_review', 'approved', 'rejected'],
      default: 'submitted',
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
    },
    reviewComments: String,
  },
  {
    timestamps: true,
  }
);

presentationSchema.index({ student: 1, batch: 1 });

module.exports = mongoose.model('Presentation', presentationSchema);
