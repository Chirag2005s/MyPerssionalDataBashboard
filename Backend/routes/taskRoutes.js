const express = require('express');
const router = express.Router();
const {
  getTasks,
  createTask,
  getTaskById,
  updateTask,
  deleteTask,
  bulkUpdateTasks,
} = require('../controllers/taskController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.route('/').get(getTasks).post(createTask);
router.patch('/bulk', bulkUpdateTasks);
router.route('/:id').get(getTaskById).patch(updateTask).delete(deleteTask);

module.exports = router;
