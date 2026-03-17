const express = require('express');
const router = express.Router();
const certificateController = require('../controllers/certificateController');
const { authenticate, isAdmin, isStudent } = require('../middleware/auth');

router.get(
  '/eligibility/:studentId/:batchId',
  authenticate,
  isAdmin,
  certificateController.checkStudentEligibility
);
router.post(
  '/generate/:studentId/:batchId',
  authenticate,
  isAdmin,
  certificateController.generateStudentCertificate
);
router.get('/batch/:batchId', authenticate, isAdmin, certificateController.getBatchCertificates);
router.get('/me', authenticate, isStudent, certificateController.getMyCertificate);
router.get('/verify/:certificateId', certificateController.verifyCertificate);

module.exports = router;
