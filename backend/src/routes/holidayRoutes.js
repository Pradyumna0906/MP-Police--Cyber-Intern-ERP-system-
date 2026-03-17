const express = require('express');
const router = express.Router();
const holidayController = require('../controllers/holidayController');
const { authenticate } = require('../middleware/auth');

router.get('/', authenticate, holidayController.getHolidays);
router.get('/monthly', authenticate, holidayController.getMonthlyHolidays);

module.exports = router;
