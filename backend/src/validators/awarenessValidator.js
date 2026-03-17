const Joi = require('joi');

const createAwarenessReportSchema = Joi.object({
  institutionName: Joi.string().min(2).max(200).required(),
  institutionType: Joi.string().valid('school', 'college', 'institution', 'other').required(),
  location: Joi.string().min(2).max(300).required(),
  date: Joi.date().iso().required(),
  audienceSize: Joi.number().min(1).required(),
  awarenessTopic: Joi.string().min(3).max(200).required(),
  description: Joi.string().min(10).required(),
});

module.exports = { createAwarenessReportSchema };
