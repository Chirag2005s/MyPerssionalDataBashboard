const User = require('../models/User');
const Task = require('../models/Task');
const Project = require('../models/Project');
const { seedUserData } = require('../services/seedService');

// @desc Get all users with their platform stats (Admin only)
// @route GET /api/admin/users
exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });

    const usersWithStats = await Promise.all(
      users.map(async (u) => {
        const taskCount = await Task.countDocuments({ userId: u._id });
        const projectCount = await Project.countDocuments({ userId: u._id });

        return {
          ...u.toObject(),
          stats: {
            taskCount,
            projectCount,
          },
        };
      })
    );

    res.status(200).json({
      success: true,
      count: usersWithStats.length,
      users: usersWithStats,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Add a new user with role and admin privileges (Admin only)
// @route POST /api/admin/users
exports.addUser = async (req, res, next) => {
  try {
    const { name, email, password, role, isAdmin } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required to create a new user.',
      });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'A user with this email already exists.',
      });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: role || 'Developer',
      isAdmin: Boolean(isAdmin),
    });

    // Populate seed workspace only for non-admin users; new admin users start empty
    if (!user.isAdmin) {
      await seedUserData(user._id);
    }

    res.status(201).json({
      success: true,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isAdmin: user.isAdmin,
        createdAt: user.createdAt,
      },
      message: `User ${user.name} created successfully with role ${user.role}`,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Update user role or admin status (Admin only)
// @route PATCH /api/admin/users/:id/role
exports.updateUserRole = async (req, res, next) => {
  try {
    const { role, isAdmin } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (role !== undefined) user.role = role;
    if (isAdmin !== undefined) user.isAdmin = Boolean(isAdmin);

    await user.save();

    res.status(200).json({
      success: true,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isAdmin: user.isAdmin,
      },
      message: 'User permissions updated successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc Delete a user and associated data (Admin only)
// @route DELETE /api/admin/users/:id
exports.deleteUser = async (req, res, next) => {
  try {
    // Prevent admin from deleting themselves
    if (req.user._id.toString() === req.params.id) {
      return res.status(400).json({
        success: false,
        message: 'You cannot delete your own active administrator account.',
      });
    }

    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Cleanup user's data
    await Task.deleteMany({ userId: req.params.id });
    await Project.deleteMany({ userId: req.params.id });

    res.status(200).json({
      success: true,
      message: `User ${user.name} and associated records deleted successfully`,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get platform-wide admin metrics (Admin only)
// @route GET /api/admin/stats
exports.getPlatformStats = async (req, res, next) => {
  try {
    const [totalUsers, totalAdmins, totalTasks, totalProjects] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ isAdmin: true }),
      Task.countDocuments(),
      Project.countDocuments(),
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalAdmins,
        totalDevelopers: totalUsers - totalAdmins,
        totalTasks,
        totalProjects,
        databaseStatus: 'Healthy (MongoDB Atlas)',
      },
    });
  } catch (error) {
    next(error);
  }
};
