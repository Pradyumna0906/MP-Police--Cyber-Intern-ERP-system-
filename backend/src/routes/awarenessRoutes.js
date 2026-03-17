const express = require('express');
const router = express.Router();
const awarenessController = require('../controllers/awarenessController');
const { authenticate, isAdmin, isStudent } = require('../middleware/auth');
const { uploadFields } = require('../services/fileUpload');

router.post(
  '/',
  authenticate,
  isStudent,
  uploadFields([
    { name: 'photos', maxCount: 10 },
    { name: 'reportPdf', maxCount: 1 },
  ]),
  awarenessController.createReport
);
router.get('/me', authenticate, isStudent, awarenessController.getMyReports);
router.get('/', authenticate, isAdmin, awarenessController.getAllReports);
router.put('/:id/review', authenticate, isAdmin, awarenessController.reviewReport);

module.exports = router;
