const mongoose = require('mongoose');

const awarenessReportSchema = new mongoose.Schema(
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
    institutionName: {
      type: String,
      required: [true, 'Institution name is required'],
      trim: true,
    },
    institutionType: {
      type: String,
      enum: ['school', 'college', 'institution', 'other'],
      required: true,
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
    },
    date: {
      type: Date,
      required: true,
    },
    audienceSize: {
      type: Number,
      required: true,
      min: 1,
    },
    awarenessTopic: {
      type: String,
      required: [true, 'Awareness topic is required'],
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    photos: [
      {
        filename: String,
        url: String,
        mimeType: String,
      },
    ],
    reportPdf: {
      filename: String,
      url: String,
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

awarenessReportSchema.index({ student: 1, batch: 1 });

module.exports = mongoose.model('AwarenessReport', awarenessReportSchema);
