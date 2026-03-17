const Joi = require('joi');

const createBatchSchema = Joi.object({
  month: Joi.number().min(1).max(12).required(),
  year: Joi.number().min(2024).max(2030).required(),
  description: Joi.string().max(500).optional(),
  maxStudents: Joi.number().min(1).max(200).default(50),
});

const assignStudentsSchema = Joi.object({
  studentIds: Joi.array().items(Joi.string().hex().length(24)).min(1).required(),
});

module.exports = { createBatchSchema, assignStudentsSchema };
