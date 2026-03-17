const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendanceController');
const { authenticate, isAdmin, isStudent } = require('../middleware/auth');

router.post('/', authenticate, isStudent, attendanceController.markAttendance);
router.get('/me', authenticate, isStudent, attendanceController.getMyAttendance);
router.get('/batch/:batchId', authenticate, isAdmin, attendanceController.getBatchAttendance);
router.get('/batch/:batchId/heatmap', authenticate, isAdmin, attendanceController.getAttendanceHeatmap);
router.post('/override', authenticate, isAdmin, attendanceController.adminOverride);

module.exports = router;
