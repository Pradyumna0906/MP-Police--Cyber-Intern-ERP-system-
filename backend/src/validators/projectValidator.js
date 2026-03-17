const Joi = require('joi');

const createProjectSchema = Joi.object({
  title: Joi.string().min(3).max(200).required(),
  description: Joi.string().min(10).required(),
  githubUrl: Joi.string().uri().optional(),
  technologies: Joi.array().items(Joi.string()).optional(),
});

const createPresentationSchema = Joi.object({
  title: Joi.string().min(3).max(200).required(),
  projectSummary: Joi.string().min(10).required(),
});

module.exports = { createProjectSchema, createPresentationSchema };
