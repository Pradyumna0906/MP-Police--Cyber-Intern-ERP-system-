const Attendance = require('../models/Attendance');
const Submission = require('../models/Submission');
const Student = require('../models/Student');
const Batch = require('../models/Batch');
const DailyNote = require('../models/DailyNote');
const AwarenessReport = require('../models/AwarenessReport');
const ApiResponse = require('../utils/apiResponse');
const config = require('../config');
const logger = require('../utils/logger');

exports.getBatchAnalytics = async (req, res, next) => {
  try {
    const { batchId } = req.params;

    const batch = await Batch.findById(batchId).populate(
      'students',
      'name userId email'
    );
    if (!batch) {
      return ApiResponse.error(res, 'Batch not found.', 404);
    }

    const studentIds = batch.students.map((s) => s._id);

    const attendanceStats = await Attendance.aggregate([
      { $match: { batch: batch._id, status: 'present' } },
      {
        $group: {
          _id: '$student',
          totalDays: { $sum: 1 },
        },
      },
    ]);

    const submissionStats = await Submission.aggregate([
      { $match: { batch: batch._id } },
      {
        $group: {
          _id: '$student',
          total: { $sum: 1 },
          submitted: {
            $sum: { $cond: [{ $ne: ['$status', 'pending'] }, 1, 0] },
          },
          approved: {
            $sum: { $cond: [{ $eq: ['$status', 'approved'] }, 1, 0] },
          },
        },
      },
    ]);

    const noteStats = await DailyNote.aggregate([
      {
        $match: {
          student: { $in: studentIds },
          batch: batch._id,
        },
      },
      {
        $group: {
          _id: '$student',
          totalNotes: { $sum: 1 },
        },
      },
    ]);

    const awarenessStats = await AwarenessReport.aggregate([
      { $match: { batch: batch._id } },
      {
        $group: {
          _id: null,
          totalPrograms: { $sum: 1 },
          totalAudience: { $sum: '$audienceSize' },
          approved: {
            $sum: { $cond: [{ $eq: ['$status', 'approved'] }, 1, 0] },
          },
        },
      },
    ]);

    const studentAnalytics = batch.students.map((student) => {
      const attendance = attendanceStats.find(
        (a) => a._id.toString() === student._id.toString()
      );
      const submissions = submissionStats.find(
        (s) => s._id.toString() === student._id.toString()
      );
      const notes = noteStats.find(
        (n) => n._id.toString() === student._id.toString()
      );

      const attendanceDays = attendance ? attendance.totalDays : 0;
      const tasksSubmitted = submissions ? submissions.submitted : 0;
      const tasksApproved = submissions ? submissions.approved : 0;
      const notesCount = notes ? notes.totalNotes : 0;

      const attendanceScore = Math.min((attendanceDays / 27) * 40, 40);
      const taskScore = (tasksApproved / 3) * 40;
      const notesScore = Math.min((notesCount / 20) * 20, 20);
      const progressScore = Math.round(attendanceScore + taskScore + notesScore);

      return {
        student: {
          _id: student._id,
          name: student.name,
          userId: student.userId,
        },
        attendanceDays,
        tasksSubmitted,
        tasksApproved,
        notesCount,
        progressScore,
        riskLevel:
          attendanceDays < 15
            ? 'high'
            : attendanceDays < 22
              ? 'medium'
              : 'low',
      };
    });

    const batchAverage =
      studentAnalytics.length > 0
        ? Math.round(
            studentAnalytics.reduce((sum, s) => sum + s.progressScore, 0) /
              studentAnalytics.length
          )
        : 0;

    ApiResponse.success(res, {
      batch: { _id: batch._id, name: batch.name },
      batchAverage,
      totalStudents: batch.students.length,
      awarenessStats: awarenessStats[0] || {
        totalPrograms: 0,
        totalAudience: 0,
        approved: 0,
      },
      students: studentAnalytics,
      riskStudents: studentAnalytics.filter((s) => s.riskLevel === 'high'),
    });
  } catch (error) {
    next(error);
  }
};

exports.getStudentAnalytics = async (req, res, next) => {
  try {
    const studentId = req.params.studentId || req.user._id;
    const student = await Student.findById(studentId).populate('batch');

    if (!student) {
      return ApiResponse.error(res, 'Student not found.', 404);
    }

    if (!student.batch) {
      return ApiResponse.success(res, { message: 'Not assigned to a batch yet.' });
    }

    const attendanceRecords = await Attendance.find({
      student: studentId,
      batch: student.batch._id,
    }).sort({ date: 1 });

    const submissions = await Submission.find({
      student: studentId,
      batch: student.batch._id,
    }).populate('task', 'title type');

    const notes = await DailyNote.find({
      student: studentId,
      batch: student.batch._id,
    });

    const awarenessReports = await AwarenessReport.find({
      student: studentId,
      batch: student.batch._id,
    });

    const attendanceDays = attendanceRecords.filter(
      (a) => a.status === 'present'
    ).length;
    const tasksApproved = submissions.filter(
      (s) => s.status === 'approved'
    ).length;

    const attendanceScore = Math.min((attendanceDays / 27) * 40, 40);
    const taskScore = (tasksApproved / 3) * 40;
    const notesScore = Math.min((notes.length / 20) * 20, 20);
    const progressScore = Math.round(attendanceScore + taskScore + notesScore);

    ApiResponse.success(res, {
      student: {
        name: student.name,
        userId: student.userId,
        batch: student.batch.name,
      },
      progressScore,
      attendance: {
        total: attendanceDays,
        required: 27,
        percentage: Math.round((attendanceDays / 27) * 100),
        records: attendanceRecords,
      },
      tasks: {
        submissions,
        totalSubmitted: submissions.filter((s) => s.status !== 'pending').length,
        totalApproved: tasksApproved,
      },
      notes: {
        totalNotes: notes.length,
      },
      awarenessReports: {
        total: awarenessReports.length,
        totalAudience: awarenessReports.reduce(
          (sum, r) => sum + (r.audienceSize || 0),
          0
        ),
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getAIInsights = async (req, res, next) => {
  try {
    const { batchId } = req.params;

    const batch = await Batch.findById(batchId).populate('students', 'name userId');
    if (!batch) {
      return ApiResponse.error(res, 'Batch not found.', 404);
    }

    try {
      const http = require('http');
      const aiUrl = new URL(`${config.aiServiceUrl}/api/analyze/batch`);

      const postData = JSON.stringify({ batch_id: batchId });

      const options = {
        hostname: aiUrl.hostname,
        port: aiUrl.port,
        path: aiUrl.pathname,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(postData),
        },
        timeout: 10000,
      };

      const aiRequest = http.request(options, (aiRes) => {
        let data = '';
        aiRes.on('data', (chunk) => {
          data += chunk;
        });
        aiRes.on('end', () => {
          try {
            const insights = JSON.parse(data);
            ApiResponse.success(res, insights);
          } catch {
            ApiResponse.success(res, {
              message: 'AI service returned non-JSON response. Using basic analytics.',
              fallback: true,
            });
          }
        });
      });

      aiRequest.on('error', () => {
        ApiResponse.success(res, {
          message: 'AI analytics service is currently unavailable. Using basic analytics.',
          fallback: true,
        });
      });

      aiRequest.on('timeout', () => {
        aiRequest.destroy();
        ApiResponse.success(res, {
          message: 'AI analytics service timed out. Using basic analytics.',
          fallback: true,
        });
      });

      aiRequest.write(postData);
      aiRequest.end();
    } catch (aiError) {
      logger.error(`AI service error: ${aiError.message}`);
      ApiResponse.success(res, {
        message: 'AI analytics service unavailable.',
        fallback: true,
      });
    }
  } catch (error) {
    next(error);
  }
};
