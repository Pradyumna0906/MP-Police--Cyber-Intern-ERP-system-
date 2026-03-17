const express = require('express');
const router = express.Router();
const projectController = require('../controllers/projectController');
const { authenticate, isAdmin, isStudent } = require('../middleware/auth');
const { uploadFields, uploadSingle } = require('../services/fileUpload');

// Projects
router.post(
  '/',
  authenticate,
  isStudent,
  uploadFields([
    { name: 'screenshots', maxCount: 10 },
    { name: 'documentation', maxCount: 1 },
    { name: 'demoVideo', maxCount: 1 },
  ]),
  projectController.submitProject
);
router.get('/me', authenticate, isStudent, projectController.getMyProject);
router.get('/', authenticate, isAdmin, projectController.getAllProjects);

// Presentations
router.post(
  '/presentation',
  authenticate,
  isStudent,
  uploadSingle('file'),
  projectController.submitPresentation
);
router.get('/presentation/me', authenticate, isStudent, projectController.getMyPresentation);
router.get('/presentations', authenticate, isAdmin, projectController.getAllPresentations);

module.exports = router;
