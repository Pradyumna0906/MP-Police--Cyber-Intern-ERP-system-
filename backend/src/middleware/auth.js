const jwt = require('jsonwebtoken');
const config = require('../config');
const Admin = require('../models/Admin');
const Student = require('../models/Student');
const ApiResponse = require('../utils/apiResponse');

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return ApiResponse.error(res, 'Access denied. No token provided.', 401);
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, config.jwtSecret);

    if (decoded.role === 'admin' || decoded.role === 'super_admin') {
      const admin = await Admin.findById(decoded.id);
      if (!admin || !admin.isActive) {
        return ApiResponse.error(res, 'Invalid token or account deactivated.', 401);
      }
      req.user = admin;
      req.userRole = decoded.role;
      req.userModel = 'Admin';
    } else {
      const student = await Student.findById(decoded.id);
      if (!student || !student.isActive) {
        return ApiResponse.error(res, 'Invalid token or account deactivated.', 401);
      }
      req.user = student;
      req.userRole = 'student';
      req.userModel = 'Student';
    }

    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return ApiResponse.error(res, 'Token expired. Please login again.', 401);
    }
    if (error.name === 'JsonWebTokenError') {
      return ApiResponse.error(res, 'Invalid token.', 401);
    }
    return ApiResponse.error(res, 'Authentication failed.', 500);
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.userRole)) {
      return ApiResponse.error(res, 'Access denied. Insufficient permissions.', 403);
    }
    next();
  };
};

const isAdmin = authorize('admin', 'super_admin');
const isStudent = authorize('student');

module.exports = { authenticate, authorize, isAdmin, isStudent };
