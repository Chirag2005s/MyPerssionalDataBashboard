const express = require('express');
const router = express.Router();
const {
  getSchedule,
  createEvent,
  updateEvent,
  deleteEvent,
} = require('../controllers/scheduleController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.route('/').get(getSchedule).post(createEvent);
router.route('/:id').patch(updateEvent).delete(deleteEvent);

module.exports = router;
