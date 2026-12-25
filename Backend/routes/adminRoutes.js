const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  addUser,
  updateUserRole,
  deleteUser,
  getPlatformStats,
} = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// All admin routes require valid authentication AND admin privileges
router.use(protect);
router.use(adminOnly);

router.route('/users').get(getAllUsers).post(addUser);
router.route('/users/:id/role').patch(updateUserRole);
router.route('/users/:id').delete(deleteUser);
router.get('/stats', getPlatformStats);

module.exports = router;
