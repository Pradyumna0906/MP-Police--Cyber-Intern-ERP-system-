const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const config = require('../config');
const Admin = require('../models/Admin');
const Student = require('../models/Student');
const ApiResponse = require('../utils/apiResponse');
const { sendPasswordResetEmail } = require('../utils/emailService');
const logger = require('../utils/logger');

const generateToken = (user, role) => {
  return jwt.sign({ id: user._id, role }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  });
};

exports.login = async (req, res, next) => {
  try {
    const { email, password, role } = req.body;

    let user;
    let userRole;

    if (role === 'admin') {
      user = await Admin.findOne({ email }).select('+password');
      userRole = user ? user.role : 'admin';
    } else {
      user = await Student.findOne({ email }).select('+password');
      userRole = 'student';
    }

    if (!user) {
      return ApiResponse.error(res, 'Invalid email or password.', 401);
    }

    if (!user.isActive) {
      return ApiResponse.error(res, 'Account has been deactivated. Contact administrator.', 401);
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return ApiResponse.error(res, 'Invalid email or password.', 401);
    }

    user.lastLogin = new Date();
    await user.save();

    const token = generateToken(user, userRole);

    const userData = user.toJSON();

    ApiResponse.success(res, {
      token,
      user: userData,
      role: userRole,
      isFirstLogin: role === 'student' ? user.isFirstLogin : false,
    }, 'Login successful');
  } catch (error) {
    next(error);
  }
};

exports.logout = async (req, res) => {
  ApiResponse.success(res, null, 'Logged out successfully');
};

exports.getProfile = async (req, res, next) => {
  try {
    let user;
    if (req.userModel === 'Admin') {
      user = await Admin.findById(req.user._id);
    } else {
      user = await Student.findById(req.user._id).populate('batch');
    }
    ApiResponse.success(res, { user, role: req.userRole });
  } catch (error) {
    next(error);
  }
};

exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    let user;
    if (req.userModel === 'Admin') {
      user = await Admin.findById(req.user._id).select('+password');
    } else {
      user = await Student.findById(req.user._id).select('+password');
    }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return ApiResponse.error(res, 'Current password is incorrect.', 400);
    }

    user.password = newPassword;
    if (req.userModel === 'Student') {
      user.isFirstLogin = false;
    }
    await user.save();

    ApiResponse.success(res, null, 'Password changed successfully');
  } catch (error) {
    next(error);
  }
};

exports.requestPasswordReset = async (req, res, next) => {
  try {
    const { email, role } = req.body;

    let user;
    if (role === 'admin') {
      user = await Admin.findOne({ email });
    } else {
      user = await Student.findOne({ email });
    }

    if (!user) {
      return ApiResponse.success(res, null, 'If the email exists, a reset link has been sent.');
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');

    user.passwordResetToken = hashedToken;
    user.passwordResetExpires = Date.now() + 3600000; // 1 hour
    await user.save();

    try {
      await sendPasswordResetEmail(email, resetToken);
    } catch (emailError) {
      logger.error(`Password reset email failed: ${emailError.message}`);
    }

    ApiResponse.success(res, null, 'If the email exists, a reset link has been sent.');
  } catch (error) {
    next(error);
  }
};

exports.resetPassword = async (req, res, next) => {
  try {
    const { token, password } = req.body;

    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    let user = await Admin.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: Date.now() },
    });

    if (!user) {
      user = await Student.findOne({
        passwordResetToken: hashedToken,
        passwordResetExpires: { $gt: Date.now() },
      });
    }

    if (!user) {
      return ApiResponse.error(res, 'Invalid or expired reset token.', 400);
    }

    user.password = password;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    if (user.constructor.modelName === 'Student') {
      user.isFirstLogin = false;
    }
    await user.save();

    ApiResponse.success(res, null, 'Password reset successful. You can now login with your new password.');
  } catch (error) {
    next(error);
  }
};
