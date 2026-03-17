const Joi = require('joi');

const createTaskSchema = Joi.object({
  title: Joi.string().min(3).max(200).required(),
  description: Joi.string().min(10).required(),
  type: Joi.string()
    .valid('awareness_program', 'software_project', 'final_presentation')
    .required(),
  batchId: Joi.string().hex().length(24).required(),
  dueDate: Joi.date().iso().required(),
  requirements: Joi.array().items(Joi.string()),
  maxScore: Joi.number().min(1).max(100).default(100),
});

const reviewSubmissionSchema = Joi.object({
  status: Joi.string().valid('approved', 'rejected').required(),
  score: Joi.number().min(0).max(100),
  reviewComments: Joi.string().max(1000),
});

module.exports = { createTaskSchema, reviewSubmissionSchema };
