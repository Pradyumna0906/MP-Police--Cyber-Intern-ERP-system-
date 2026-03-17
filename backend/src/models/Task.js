const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ['awareness_program', 'software_project', 'final_presentation'],
      required: true,
    },
    batch: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Batch',
      required: true,
    },
    dueDate: {
      type: Date,
      required: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    requirements: [
      {
        type: String,
      },
    ],
    maxScore: {
      type: Number,
      default: 100,
    },
  },
  {
    timestamps: true,
  }
);

taskSchema.index({ batch: 1, type: 1 });

module.exports = mongoose.model('Task', taskSchema);
