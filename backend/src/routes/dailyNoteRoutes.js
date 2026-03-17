const express = require('express');
const router = express.Router();
const dailyNoteController = require('../controllers/dailyNoteController');
const { authenticate, isAdmin, isStudent } = require('../middleware/auth');

router.post('/', authenticate, isStudent, dailyNoteController.saveNote);
router.get('/me', authenticate, isStudent, dailyNoteController.getMyNotes);
router.get('/me/:date', authenticate, isStudent, dailyNoteController.getNoteByDate);
router.get('/versions/:noteId', authenticate, dailyNoteController.getNoteVersions);
router.get('/student/:studentId', authenticate, isAdmin, dailyNoteController.getStudentNotes);

module.exports = router;
