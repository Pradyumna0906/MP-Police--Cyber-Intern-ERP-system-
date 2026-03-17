const mongoose = require('mongoose');

const dailyNoteSchema = new mongoose.Schema(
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
    content: {
      type: String,
      required: true,
    },
    versions: [
      {
        content: String,
        savedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    lastAutoSave: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

dailyNoteSchema.index({ student: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('DailyNote', dailyNoteSchema);
