const Project = require('../models/Project');
const Presentation = require('../models/Presentation');
const Student = require('../models/Student');
const ApiResponse = require('../utils/apiResponse');

exports.submitProject = async (req, res, next) => {
  try {
    const student = await Student.findById(req.user._id);
    if (!student || !student.batch) {
      return ApiResponse.error(res, 'Not assigned to a batch.', 400);
    }

    const screenshots = req.files?.screenshots
      ? req.files.screenshots.map((f) => ({
          filename: f.filename,
          url: `/uploads/${f.filename}`,
          mimeType: f.mimetype,
        }))
      : [];

    const documentation = req.files?.documentation?.[0]
      ? {
          filename: req.files.documentation[0].filename,
          url: `/uploads/${req.files.documentation[0].filename}`,
        }
      : undefined;

    const demoVideo = req.files?.demoVideo?.[0]
      ? {
          filename: req.files.demoVideo[0].filename,
          url: `/uploads/${req.files.demoVideo[0].filename}`,
        }
      : undefined;

    const project = await Project.findOneAndUpdate(
      { student: req.user._id, batch: student.batch },
      {
        student: req.user._id,
        batch: student.batch,
        title: req.body.title,
        description: req.body.description,
        githubUrl: req.body.githubUrl,
        documentation,
        screenshots,
        demoVideo,
        technologies: req.body.technologies
          ? JSON.parse(req.body.technologies)
          : [],
        status: 'submitted',
      },
      { upsert: true, new: true }
    );

    ApiResponse.success(res, project, 'Project submitted successfully');
  } catch (error) {
    next(error);
  }
};

exports.getMyProject = async (req, res, next) => {
  try {
    const student = await Student.findById(req.user._id);
    const project = await Project.findOne({
      student: req.user._id,
      batch: student.batch,
    });
    ApiResponse.success(res, project);
  } catch (error) {
    next(error);
  }
};

exports.getAllProjects = async (req, res, next) => {
  try {
    const { batchId, status } = req.query;
    const query = {};

    if (batchId) query.batch = batchId;
    if (status) query.status = status;

    const projects = await Project.find(query)
      .populate('student', 'name userId email')
      .populate('batch', 'name')
      .sort({ createdAt: -1 });

    ApiResponse.success(res, projects);
  } catch (error) {
    next(error);
  }
};

exports.submitPresentation = async (req, res, next) => {
  try {
    const student = await Student.findById(req.user._id);
    if (!student || !student.batch) {
      return ApiResponse.error(res, 'Not assigned to a batch.', 400);
    }

    const file = req.file
      ? {
          filename: req.file.filename,
          url: `/uploads/${req.file.filename}`,
          mimeType: req.file.mimetype,
          size: req.file.size,
        }
      : undefined;

    const presentation = await Presentation.findOneAndUpdate(
      { student: req.user._id, batch: student.batch },
      {
        student: req.user._id,
        batch: student.batch,
        title: req.body.title,
        projectSummary: req.body.projectSummary,
        file,
        status: 'submitted',
      },
      { upsert: true, new: true }
    );

    ApiResponse.success(res, presentation, 'Presentation submitted successfully');
  } catch (error) {
    next(error);
  }
};

exports.getMyPresentation = async (req, res, next) => {
  try {
    const student = await Student.findById(req.user._id);
    const presentation = await Presentation.findOne({
      student: req.user._id,
      batch: student.batch,
    });
    ApiResponse.success(res, presentation);
  } catch (error) {
    next(error);
  }
};

exports.getAllPresentations = async (req, res, next) => {
  try {
    const { batchId, status } = req.query;
    const query = {};

    if (batchId) query.batch = batchId;
    if (status) query.status = status;

    const presentations = await Presentation.find(query)
      .populate('student', 'name userId email')
      .populate('batch', 'name')
      .sort({ createdAt: -1 });

    ApiResponse.success(res, presentations);
  } catch (error) {
    next(error);
  }
};
