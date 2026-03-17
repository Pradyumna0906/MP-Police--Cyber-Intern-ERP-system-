const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const { authenticate, isAdmin, isStudent } = require('../middleware/auth');

router.get('/batch/:batchId', authenticate, isAdmin, analyticsController.getBatchAnalytics);
router.get('/student/:studentId', authenticate, isAdmin, analyticsController.getStudentAnalytics);
router.get('/me', authenticate, isStudent, analyticsController.getStudentAnalytics);
router.get('/ai-insights/:batchId', authenticate, isAdmin, analyticsController.getAIInsights);

module.exports = router;
