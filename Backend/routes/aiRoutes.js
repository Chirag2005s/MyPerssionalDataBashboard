const express = require('express');
const router = express.Router();
const { planDay, summarizeDay } = require('../controllers/aiController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/plan-day', planDay);
router.post('/summarize-day', summarizeDay);

module.exports = router;
