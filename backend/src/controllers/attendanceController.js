const Attendance = require('../models/Attendance');
const Student = require('../models/Student');
const Batch = require('../models/Batch');
const { isHoliday, isSunday } = require('../services/holidayService');
const ApiResponse = require('../utils/apiResponse');

exports.markAttendance = async (req, res, next) => {
  try {
    const student = await Student.findById(req.user._id).populate('batch');
    if (!student || !student.batch) {
      return ApiResponse.error(res, 'Student not assigned to any batch.', 400);
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (isSunday(today)) {
      return ApiResponse.error(res, 'Cannot mark attendance on Sunday.', 400);
    }

    const holiday = await isHoliday(today);
    if (holiday) {
      return ApiResponse.error(res, `Today is a holiday: ${holiday.name}`, 400);
    }

    const existing = await Attendance.findOne({
      student: req.user._id,
      date: today,
    });

    if (existing) {
      return ApiResponse.error(res, 'Attendance already marked for today.', 409);
    }

    const attendance = await Attendance.create({
      student: req.user._id,
      batch: student.batch._id,
      date: today,
      status: 'present',
      loginTime: new Date(),
      ipAddress: req.ip,
    });

    ApiResponse.success(res, attendance, 'Attendance marked successfully', 201);
  } catch (error) {
    next(error);
  }
};

exports.getMyAttendance = async (req, res, next) => {
  try {
    const { month, year } = req.query;
    const query = { student: req.user._id };

    if (month && year) {
      const startDate = new Date(parseInt(year, 10), parseInt(month, 10) - 1, 1);
      const endDate = new Date(parseInt(year, 10), parseInt(month, 10), 0);
      query.date = { $gte: startDate, $lte: endDate };
    }

    const attendance = await Attendance.find(query).sort({ date: 1 });

    const totalPresent = attendance.filter((a) => a.status === 'present').length;

    ApiResponse.success(res, {
      records: attendance,
      summary: {
        totalPresent,
        required: 27,
        remaining: Math.max(0, 27 - totalPresent),
        percentage: Math.round((totalPresent / 27) * 100),
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getBatchAttendance = async (req, res, next) => {
  try {
    const { batchId } = req.params;
    const { date, month, year } = req.query;

    const query = { batch: batchId };

    if (date) {
      const targetDate = new Date(date);
      targetDate.setHours(0, 0, 0, 0);
      const nextDay = new Date(targetDate);
      nextDay.setDate(nextDay.getDate() + 1);
      query.date = { $gte: targetDate, $lt: nextDay };
    } else if (month && year) {
      const startDate = new Date(parseInt(year, 10), parseInt(month, 10) - 1, 1);
      const endDate = new Date(parseInt(year, 10), parseInt(month, 10), 0);
      query.date = { $gte: startDate, $lte: endDate };
    }

    const attendance = await Attendance.find(query)
      .populate('student', 'name userId email')
      .sort({ date: 1 });

    ApiResponse.success(res, attendance);
  } catch (error) {
    next(error);
  }
};

exports.adminOverride = async (req, res, next) => {
  try {
    const { studentId, date, status, reason } = req.body;

    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0);

    const student = await Student.findById(studentId);
    if (!student) {
      return ApiResponse.error(res, 'Student not found.', 404);
    }

    const attendance = await Attendance.findOneAndUpdate(
      { student: studentId, date: targetDate },
      {
        student: studentId,
        batch: student.batch,
        date: targetDate,
        status: status || 'admin_override',
        adminOverride: true,
        overrideBy: req.user._id,
        overrideReason: reason,
      },
      { upsert: true, new: true }
    );

    ApiResponse.success(res, attendance, 'Attendance override applied successfully');
  } catch (error) {
    next(error);
  }
};

exports.getAttendanceHeatmap = async (req, res, next) => {
  try {
    const { batchId } = req.params;
    const { year, month } = req.query;

    const startDate = new Date(parseInt(year, 10), parseInt(month, 10) - 1, 1);
    const endDate = new Date(parseInt(year, 10), parseInt(month, 10), 0);

    const attendance = await Attendance.aggregate([
      {
        $match: {
          batch: require('mongoose').Types.ObjectId.createFromHexString(batchId),
          date: { $gte: startDate, $lte: endDate },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
          presentCount: {
            $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] },
          },
          totalCount: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    ApiResponse.success(res, attendance);
  } catch (error) {
    next(error);
  }
};
