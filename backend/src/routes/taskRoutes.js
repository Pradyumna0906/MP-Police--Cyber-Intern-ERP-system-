const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const { authenticate, isAdmin, isStudent } = require('../middleware/auth');
const { validate } = require('../validators');
const { createTaskSchema, reviewSubmissionSchema } = require('../validators/taskValidator');
const { uploadMultiple } = require('../services/fileUpload');
const auditLog = require('../middleware/auditLogger');

router.get('/', authenticate, taskController.getAllTasks);
router.post(
  '/',
  authenticate,
  isAdmin,
  validate(createTaskSchema),
  auditLog('CREATE', 'Task'),
  taskController.createTask
);
router.get('/my-tasks', authenticate, isStudent, taskController.getMyTasks);
router.get('/:id', authenticate, taskController.getTaskById);
router.post(
  '/:taskId/submit',
  authenticate,
  isStudent,
  uploadMultiple('files', 10),
  taskController.submitTask
);
router.get('/submissions/all', authenticate, isAdmin, taskController.getSubmissions);
router.put(
  '/submissions/:submissionId/review',
  authenticate,
  isAdmin,
  validate(reviewSubmissionSchema),
  auditLog('REVIEW', 'Submission'),
  taskController.reviewSubmission
);

module.exports = router;
