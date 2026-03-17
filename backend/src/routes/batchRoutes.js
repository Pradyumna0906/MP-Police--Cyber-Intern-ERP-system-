const express = require('express');
const router = express.Router();
const batchController = require('../controllers/batchController');
const { authenticate, isAdmin } = require('../middleware/auth');
const { validate } = require('../validators');
const { createBatchSchema, assignStudentsSchema } = require('../validators/batchValidator');
const auditLog = require('../middleware/auditLogger');

router.get('/', authenticate, batchController.getAllBatches);
router.post(
  '/',
  authenticate,
  isAdmin,
  validate(createBatchSchema),
  auditLog('CREATE', 'Batch'),
  batchController.createBatch
);
router.get('/:id', authenticate, batchController.getBatchById);
router.get('/:id/dashboard', authenticate, isAdmin, batchController.getBatchDashboard);
router.post(
  '/:id/assign-students',
  authenticate,
  isAdmin,
  validate(assignStudentsSchema),
  auditLog('ASSIGN_STUDENTS', 'Batch'),
  batchController.assignStudents
);
router.put('/:id', authenticate, isAdmin, batchController.updateBatch);

module.exports = router;
