const AwarenessReport = require('../models/AwarenessReport');
const Student = require('../models/Student');
const ApiResponse = require('../utils/apiResponse');

exports.createReport = async (req, res, next) => {
  try {
    const student = await Student.findById(req.user._id);
    if (!student || !student.batch) {
      return ApiResponse.error(res, 'Not assigned to a batch.', 400);
    }

    const photos = req.files?.photos
      ? req.files.photos.map((f) => ({
          filename: f.filename,
          url: `/uploads/${f.filename}`,
          mimeType: f.mimetype,
        }))
      : [];

    const reportPdf = req.files?.reportPdf?.[0]
      ? {
          filename: req.files.reportPdf[0].filename,
          url: `/uploads/${req.files.reportPdf[0].filename}`,
        }
      : undefined;

    const report = await AwarenessReport.create({
      student: req.user._id,
      batch: student.batch,
      institutionName: req.body.institutionName,
      institutionType: req.body.institutionType,
      location: req.body.location,
      date: req.body.date,
      audienceSize: req.body.audienceSize,
      awarenessTopic: req.body.awarenessTopic,
      description: req.body.description,
      photos,
      reportPdf,
    });

    ApiResponse.success(res, report, 'Awareness report submitted successfully', 201);
  } catch (error) {
    next(error);
  }
};

exports.getMyReports = async (req, res, next) => {
  try {
    const reports = await AwarenessReport.find({ student: req.user._id })
      .sort({ createdAt: -1 });
    ApiResponse.success(res, reports);
  } catch (error) {
    next(error);
  }
};

exports.getAllReports = async (req, res, next) => {
  try {
    const { batchId, status } = req.query;
    const query = {};

    if (batchId) query.batch = batchId;
    if (status) query.status = status;

    const reports = await AwarenessReport.find(query)
      .populate('student', 'name userId email')
      .populate('batch', 'name')
      .sort({ createdAt: -1 });

    ApiResponse.success(res, reports);
  } catch (error) {
    next(error);
  }
};

exports.reviewReport = async (req, res, next) => {
  try {
    const { status, reviewComments } = req.body;

    const report = await AwarenessReport.findByIdAndUpdate(
      req.params.id,
      {
        status,
        reviewComments,
        reviewedBy: req.user._id,
      },
      { new: true }
    ).populate('student', 'name userId');

    if (!report) {
      return ApiResponse.error(res, 'Report not found.', 404);
    }

    ApiResponse.success(res, report, 'Report reviewed successfully');
  } catch (error) {
    next(error);
  }
};
