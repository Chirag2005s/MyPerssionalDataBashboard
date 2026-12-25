const express = require('express');
const router = express.Router();
const { recordSession, getSessions, getFocusStats } = require('../controllers/focusController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.route('/').get(getSessions).post(recordSession);
router.get('/stats', getFocusStats);

module.exports = router;
