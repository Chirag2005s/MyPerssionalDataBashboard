const express = require('express');
const router = express.Router();
const { getOverviewStats, getWeeklyAnalytics } = require('../controllers/analyticsController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/overview', getOverviewStats);
router.get('/weekly', getWeeklyAnalytics);

module.exports = router;
