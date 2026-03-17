const Certificate = require('../models/Certificate');
const Student = require('../models/Student');
const Batch = require('../models/Batch');
const { checkEligibility, generateCertificate } = require('../services/certificateService');
const ApiResponse = require('../utils/apiResponse');

exports.checkStudentEligibility = async (req, res, next) => {
  try {
    const { studentId, batchId } = req.params;

    const student = await Student.findById(studentId);
    if (!student) {
      return ApiResponse.error(res, 'Student not found.', 404);
    }

    const eligibility = await checkEligibility(studentId, batchId);

    ApiResponse.success(res, {
      student: { name: student.name, userId: student.userId },
      ...eligibility,
    });
  } catch (error) {
    next(error);
  }
};

exports.generateStudentCertificate = async (req, res, next) => {
  try {
    const { studentId, batchId } = req.params;

    const student = await Student.findById(studentId);
    if (!student) {
      return ApiResponse.error(res, 'Student not found.', 404);
    }

    const batch = await Batch.findById(batchId);
    if (!batch) {
      return ApiResponse.error(res, 'Batch not found.', 404);
    }

    const existingCert = await Certificate.findOne({
      student: studentId,
      batch: batchId,
    });

    if (existingCert) {
      return ApiResponse.success(res, existingCert, 'Certificate already exists');
    }

    const certificate = await generateCertificate(
      studentId,
      batchId,
      req.user._id,
      student,
      batch
    );

    ApiResponse.success(res, certificate, 'Certificate generated successfully', 201);
  } catch (error) {
    next(error);
  }
};

exports.getBatchCertificates = async (req, res, next) => {
  try {
    const { batchId } = req.params;

    const certificates = await Certificate.find({ batch: batchId })
      .populate('student', 'name userId email')
      .populate('generatedBy', 'name')
      .sort({ createdAt: -1 });

    ApiResponse.success(res, certificates);
  } catch (error) {
    next(error);
  }
};

exports.getMyCertificate = async (req, res, next) => {
  try {
    const certificate = await Certificate.findOne({
      student: req.user._id,
    }).populate('batch', 'name');

    ApiResponse.success(res, certificate);
  } catch (error) {
    next(error);
  }
};

exports.verifyCertificate = async (req, res, next) => {
  try {
    const { certificateId } = req.params;

    const certificate = await Certificate.findOne({ certificateId })
      .populate('student', 'name userId')
      .populate('batch', 'name');

    if (!certificate) {
      return ApiResponse.error(res, 'Certificate not found.', 404);
    }

    ApiResponse.success(res, {
      valid: true,
      certificate,
    });
  } catch (error) {
    next(error);
  }
};
