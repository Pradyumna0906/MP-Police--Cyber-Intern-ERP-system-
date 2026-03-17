const Batch = require('../models/Batch');
const Student = require('../models/Student');
const Attendance = require('../models/Attendance');
const Submission = require('../models/Submission');
const ApiResponse = require('../utils/apiResponse');

const MONTH_NAMES = [
  '', 'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

exports.createBatch = async (req, res, next) => {
  try {
    const { month, year, description, maxStudents } = req.body;

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);

    const batch = await Batch.create({
      name: `Batch ${MONTH_NAMES[month]} ${year}`,
      month,
      year,
      startDate,
      endDate,
      description,
      maxStudents,
      createdBy: req.user._id,
    });

    ApiResponse.success(res, batch, 'Batch created successfully', 201);
  } catch (error) {
    if (error.code === 11000) {
      return ApiResponse.error(res, 'A batch for this month and year already exists.', 409);
    }
    next(error);
  }
};

exports.getAllBatches = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, isActive, year } = req.query;
    const query = {};

    if (isActive !== undefined) query.isActive = isActive === 'true';
    if (year) query.year = parseInt(year, 10);

    const total = await Batch.countDocuments(query);
    const batches = await Batch.find(query)
      .populate('createdBy', 'name')
      .sort({ year: -1, month: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit, 10));

    ApiResponse.paginated(res, batches, page, limit, total);
  } catch (error) {
    next(error);
  }
};

exports.getBatchById = async (req, res, next) => {
  try {
    const batch = await Batch.findById(req.params.id)
      .populate('students', 'name email userId college course isActive')
      .populate('createdBy', 'name');

    if (!batch) {
      return ApiResponse.error(res, 'Batch not found.', 404);
    }

    ApiResponse.success(res, batch);
  } catch (error) {
    next(error);
  }
};

exports.assignStudents = async (req, res, next) => {
  try {
    const { studentIds } = req.body;
    const batch = await Batch.findById(req.params.id);

    if (!batch) {
      return ApiResponse.error(res, 'Batch not found.', 404);
    }

    if (batch.students.length + studentIds.length > batch.maxStudents) {
      return ApiResponse.error(res, `Batch capacity exceeded. Max: ${batch.maxStudents}`, 400);
    }

    await Batch.findByIdAndUpdate(req.params.id, {
      $addToSet: { students: { $each: studentIds } },
    });

    await Student.updateMany(
      { _id: { $in: studentIds } },
      { $set: { batch: req.params.id } }
    );

    const updatedBatch = await Batch.findById(req.params.id)
      .populate('students', 'name email userId college');

    ApiResponse.success(res, updatedBatch, 'Students assigned to batch successfully');
  } catch (error) {
    next(error);
  }
};

exports.getBatchDashboard = async (req, res, next) => {
  try {
    const batch = await Batch.findById(req.params.id)
      .populate('students', 'name email userId college isActive');

    if (!batch) {
      return ApiResponse.error(res, 'Batch not found.', 404);
    }

    const totalInterns = batch.students.length;

    const attendanceRecords = await Attendance.find({
      batch: req.params.id,
      status: 'present',
    });

    const totalPossibleDays = totalInterns > 0 ? 27 : 0;
    const totalPresent = attendanceRecords.length;
    const attendanceAverage = totalInterns > 0
      ? Math.round((totalPresent / (totalInterns * totalPossibleDays)) * 100)
      : 0;

    const submissions = await Submission.find({ batch: req.params.id });
    const approvedSubmissions = submissions.filter((s) => s.status === 'approved').length;
    const totalExpectedSubmissions = totalInterns * 3;
    const taskCompletion = totalExpectedSubmissions > 0
      ? Math.round((approvedSubmissions / totalExpectedSubmissions) * 100)
      : 0;

    ApiResponse.success(res, {
      batch,
      stats: {
        totalInterns,
        attendanceAverage: Math.min(attendanceAverage, 100),
        taskCompletion,
        totalSubmissions: submissions.length,
        approvedSubmissions,
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.updateBatch = async (req, res, next) => {
  try {
    const batch = await Batch.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!batch) {
      return ApiResponse.error(res, 'Batch not found.', 404);
    }

    ApiResponse.success(res, batch, 'Batch updated successfully');
  } catch (error) {
    next(error);
  }
};
