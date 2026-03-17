const Student = require('../models/Student');
const Batch = require('../models/Batch');
const ApiResponse = require('../utils/apiResponse');
const { generateUserId, generatePassword } = require('../utils/generateCredentials');
const { sendCredentialsEmail } = require('../utils/emailService');
const logger = require('../utils/logger');

exports.createStudent = async (req, res, next) => {
  try {
    const { name, email, college, course, contact, batchId } = req.body;

    const existingStudent = await Student.findOne({ email });
    if (existingStudent) {
      return ApiResponse.error(res, 'A student with this email already exists.', 409);
    }

    const userId = generateUserId();
    const password = generatePassword();

    const studentData = {
      userId,
      name,
      email,
      password,
      college,
      course,
      contact,
    };

    if (batchId) {
      const batch = await Batch.findById(batchId);
      if (!batch) {
        return ApiResponse.error(res, 'Batch not found.', 404);
      }
      studentData.batch = batchId;
    }

    const student = await Student.create(studentData);

    if (batchId) {
      await Batch.findByIdAndUpdate(batchId, {
        $addToSet: { students: student._id },
      });
    }

    try {
      await sendCredentialsEmail(student, password);
    } catch (emailError) {
      logger.warn(`Failed to send credentials email to ${email}: ${emailError.message}`);
    }

    ApiResponse.success(
      res,
      {
        student,
        credentials: { userId, generatedPassword: password },
      },
      'Student registered successfully',
      201
    );
  } catch (error) {
    next(error);
  }
};

exports.getAllStudents = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, batch, search, isActive } = req.query;
    const query = {};

    if (batch) query.batch = batch;
    if (isActive !== undefined) query.isActive = isActive === 'true';
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { userId: { $regex: search, $options: 'i' } },
        { college: { $regex: search, $options: 'i' } },
      ];
    }

    const total = await Student.countDocuments(query);
    const students = await Student.find(query)
      .populate('batch', 'name month year')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit, 10));

    ApiResponse.paginated(res, students, page, limit, total);
  } catch (error) {
    next(error);
  }
};

exports.getStudentById = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id).populate('batch');
    if (!student) {
      return ApiResponse.error(res, 'Student not found.', 404);
    }
    ApiResponse.success(res, student);
  } catch (error) {
    next(error);
  }
};

exports.updateStudent = async (req, res, next) => {
  try {
    const student = await Student.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('batch');

    if (!student) {
      return ApiResponse.error(res, 'Student not found.', 404);
    }

    ApiResponse.success(res, student, 'Student updated successfully');
  } catch (error) {
    next(error);
  }
};

exports.getMyProfile = async (req, res, next) => {
  try {
    const student = await Student.findById(req.user._id).populate('batch');
    ApiResponse.success(res, student);
  } catch (error) {
    next(error);
  }
};
