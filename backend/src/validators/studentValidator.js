const Joi = require('joi');

const createStudentSchema = Joi.object({
  name: Joi.string().min(2).max(100).required().messages({
    'any.required': 'Student name is required',
  }),
  email: Joi.string().email().required().messages({
    'string.email': 'Please provide a valid email address',
    'any.required': 'Email is required',
  }),
  college: Joi.string().min(2).max(200).required(),
  course: Joi.string().min(2).max(100).required(),
  contact: Joi.string()
    .pattern(/^[6-9]\d{9}$/)
    .required()
    .messages({
      'string.pattern.base': 'Please provide a valid 10-digit Indian mobile number',
    }),
  batchId: Joi.string().hex().length(24).optional(),
});

const updateStudentSchema = Joi.object({
  name: Joi.string().min(2).max(100),
  college: Joi.string().min(2).max(200),
  course: Joi.string().min(2).max(100),
  contact: Joi.string().pattern(/^[6-9]\d{9}$/),
  isActive: Joi.boolean(),
}).min(1);

module.exports = { createStudentSchema, updateStudentSchema };
