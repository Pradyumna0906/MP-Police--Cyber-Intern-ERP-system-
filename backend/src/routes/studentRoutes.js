const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const { authenticate, isAdmin, isStudent } = require('../middleware/auth');
const { validate } = require('../validators');
const { createStudentSchema, updateStudentSchema } = require('../validators/studentValidator');
const auditLog = require('../middleware/auditLogger');

router.get('/', authenticate, isAdmin, studentController.getAllStudents);
router.post(
  '/',
  authenticate,
  isAdmin,
  validate(createStudentSchema),
  auditLog('CREATE', 'Student'),
  studentController.createStudent
);
router.get('/me', authenticate, isStudent, studentController.getMyProfile);
router.get('/:id', authenticate, isAdmin, studentController.getStudentById);
router.put(
  '/:id',
  authenticate,
  isAdmin,
  validate(updateStudentSchema),
  auditLog('UPDATE', 'Student'),
  studentController.updateStudent
);

module.exports = router;
