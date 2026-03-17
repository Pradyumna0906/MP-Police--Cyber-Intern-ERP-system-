const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    task: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Task',
      required: true,
    },
    batch: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Batch',
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'submitted', 'under_review', 'approved', 'rejected'],
      default: 'pending',
    },
    submittedAt: {
      type: Date,
    },
    files: [
      {
        filename: String,
        originalName: String,
        url: String,
        mimeType: String,
        size: Number,
      },
    ],
    comments: {
      type: String,
    },
    score: {
      type: Number,
      min: 0,
      max: 100,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
    },
    reviewedAt: {
      type: Date,
    },
    reviewComments: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

submissionSchema.index({ student: 1, task: 1 }, { unique: true });

module.exports = mongoose.model('Submission', submissionSchema);
