const express = require('express');
const router = express.Router();
const {
  getSchedule,
  getShareableUsers,
  createEvent,
  updateEvent,
  deleteEvent,
} = require('../controllers/scheduleController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/users', getShareableUsers);
router.route('/').get(getSchedule).post(createEvent);
router.route('/:id').patch(updateEvent).delete(deleteEvent);

module.exports = router;
