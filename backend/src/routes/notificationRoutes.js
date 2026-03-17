const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');
const { authenticate, isAdmin } = require('../middleware/auth');

router.post('/', authenticate, isAdmin, notificationController.createNotification);
router.get('/me', authenticate, notificationController.getMyNotifications);
router.put('/:notificationId/read', authenticate, notificationController.markAsRead);
router.put('/read-all', authenticate, notificationController.markAllAsRead);

module.exports = router;
