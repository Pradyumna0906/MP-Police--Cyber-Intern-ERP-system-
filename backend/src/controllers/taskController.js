const Task = require('../models/Task');
const Submission = require('../models/Submission');
const Student = require('../models/Student');
const ApiResponse = require('../utils/apiResponse');

exports.createTask = async (req, res, next) => {
  try {
    const task = await Task.create({
      ...req.body,
      batch: req.body.batchId,
      createdBy: req.user._id,
    });

    const students = await Student.find({ batch: req.body.batchId, isActive: true });
    const submissions = students.map((student) => ({
      student: student._id,
      task: task._id,
      batch: req.body.batchId,
      status: 'pending',
    }));

    if (submissions.length > 0) {
      await Submission.insertMany(submissions);
    }

    ApiResponse.success(res, task, 'Task created successfully', 201);
  } catch (error) {
    next(error);
  }
};

exports.getAllTasks = async (req, res, next) => {
  try {
    const { batchId, type } = req.query;
    const query = {};

    if (batchId) query.batch = batchId;
    if (type) query.type = type;

    const tasks = await Task.find(query)
      .populate('batch', 'name')
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 });

    ApiResponse.success(res, tasks);
  } catch (error) {
    next(error);
  }
};

exports.getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('batch', 'name')
      .populate('createdBy', 'name');

    if (!task) {
      return ApiResponse.error(res, 'Task not found.', 404);
    }

    ApiResponse.success(res, task);
  } catch (error) {
    next(error);
  }
};

exports.getMyTasks = async (req, res, next) => {
  try {
    const student = await Student.findById(req.user._id);
    if (!student || !student.batch) {
      return ApiResponse.error(res, 'Not assigned to a batch.', 400);
    }

    const tasks = await Task.find({ batch: student.batch, isActive: true })
      .sort({ createdAt: -1 });

    const submissions = await Submission.find({
      student: req.user._id,
      batch: student.batch,
    });

    const tasksWithStatus = tasks.map((task) => {
      const submission = submissions.find(
        (s) => s.task.toString() === task._id.toString()
      );
      return {
        ...task.toObject(),
        submission: submission || null,
      };
    });

    ApiResponse.success(res, tasksWithStatus);
  } catch (error) {
    next(error);
  }
};

exports.submitTask = async (req, res, next) => {
  try {
    const { taskId } = req.params;
    const student = await Student.findById(req.user._id);

    const task = await Task.findById(taskId);
    if (!task) {
      return ApiResponse.error(res, 'Task not found.', 404);
    }

    const files = req.files
      ? req.files.map((f) => ({
          filename: f.filename,
          originalName: f.originalname,
          url: `/uploads/${f.filename}`,
          mimeType: f.mimetype,
          size: f.size,
        }))
      : [];

    const submission = await Submission.findOneAndUpdate(
      { student: req.user._id, task: taskId },
      {
        student: req.user._id,
        task: taskId,
        batch: student.batch,
        status: 'submitted',
        submittedAt: new Date(),
        files,
        comments: req.body.comments,
      },
      { upsert: true, new: true }
    );

    ApiResponse.success(res, submission, 'Task submitted successfully');
  } catch (error) {
    next(error);
  }
};

exports.reviewSubmission = async (req, res, next) => {
  try {
    const { submissionId } = req.params;
    const { status, score, reviewComments } = req.body;

    const submission = await Submission.findByIdAndUpdate(
      submissionId,
      {
        status,
        score,
        reviewComments,
        reviewedBy: req.user._id,
        reviewedAt: new Date(),
      },
      { new: true }
    )
      .populate('student', 'name userId')
      .populate('task', 'title type');

    if (!submission) {
      return ApiResponse.error(res, 'Submission not found.', 404);
    }

    ApiResponse.success(res, submission, 'Submission reviewed successfully');
  } catch (error) {
    next(error);
  }
};

exports.getSubmissions = async (req, res, next) => {
  try {
    const { batchId, taskId, status } = req.query;
    const query = {};

    if (batchId) query.batch = batchId;
    if (taskId) query.task = taskId;
    if (status) query.status = status;

    const submissions = await Submission.find(query)
      .populate('student', 'name userId email')
      .populate('task', 'title type')
      .sort({ submittedAt: -1 });

    ApiResponse.success(res, submissions);
  } catch (error) {
    next(error);
  }
};
