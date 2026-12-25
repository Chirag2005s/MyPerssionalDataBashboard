const express = require('express');
const router = express.Router();
const {
  getRoadmaps,
  createRoadmap,
  updateRoadmap,
  deleteRoadmap,
} = require('../controllers/roadmapController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.route('/').get(getRoadmaps).post(createRoadmap);
router.route('/:id').patch(updateRoadmap).delete(deleteRoadmap);

module.exports = router;
