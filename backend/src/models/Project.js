const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema(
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
      required: [true, 'Project title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    githubUrl: {
      type: String,
      trim: true,
    },
    documentation: {
      filename: String,
      url: String,
    },
    screenshots: [
      {
        filename: String,
        url: String,
        mimeType: String,
      },
    ],
    demoVideo: {
      filename: String,
      url: String,
    },
    technologies: [String],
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

projectSchema.index({ student: 1, batch: 1 });

module.exports = mongoose.model('Project', projectSchema);
