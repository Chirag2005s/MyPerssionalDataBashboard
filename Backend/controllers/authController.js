const User = require('../models/User');
const { sendTokenResponse } = require('../utils/jwt');
const { seedUserData } = require('../services/seedService');

// @desc Register user
// @route POST /api/auth/register
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already exists with this email' });
    }

    const user = await User.create({
      name: name || 'Developer',
      email,
      password,
      role: role || 'Full-Stack Developer',
    });

    // Populate seed workspace data for instant productivity
    await seedUserData(user._id);

    sendTokenResponse(user, 201, res);
  } catch (error) {
    next(error);
  }
};

// @desc Login user
// @route POST /api/auth/login
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide an email and password' });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    sendTokenResponse(user, 200, res);
  } catch (error) {
    next(error);
  }
};

// @desc Logout user / clear cookie
// @route POST /api/auth/logout
exports.logout = async (req, res) => {
  res.cookie('token', 'none', {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true,
  });

  res.status(200).json({
    success: true,
    message: 'User logged out successfully',
  });
};

// @desc Get current authenticated user
// @route GET /api/auth/me
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Update user profile / settings
// @route PATCH /api/auth/profile
exports.updateProfile = async (req, res, next) => {
  try {
    const { name, role, avatar, timezone, workingHours, pomodoroSettings, preferences, aiConfig } = req.body;

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (name) user.name = name;
    if (role) user.role = role;
    if (avatar) user.avatar = avatar;
    if (timezone) user.timezone = timezone;
    if (workingHours) {
      user.workingHours = {
        ...(user.workingHours?.toObject ? user.workingHours.toObject() : user.workingHours),
        ...workingHours,
      };
    }
    if (pomodoroSettings) {
      user.pomodoroSettings = {
        ...(user.pomodoroSettings?.toObject ? user.pomodoroSettings.toObject() : user.pomodoroSettings),
        ...pomodoroSettings,
      };
    }
    if (preferences) {
      user.preferences = {
        ...(user.preferences?.toObject ? user.preferences.toObject() : user.preferences),
        ...preferences,
      };
    }
    if (aiConfig) {
      user.aiConfig = {
        ...(user.aiConfig?.toObject ? user.aiConfig.toObject() : user.aiConfig),
        ...aiConfig,
      };
    }

    await user.save();

    res.status(200).json({
      success: true,
      user,
      message: 'Profile updated successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc Auto-seed Rahul Sharma demo account if doesn't exist
// @route POST /api/auth/demo
exports.demoLogin = async (req, res, next) => {
  try {
    let rahul = await User.findOne({ email: 'rahul@devflow.local' });
    if (!rahul) {
      rahul = await User.create({
        name: 'Rahul Sharma',
        email: 'rahul@devflow.local',
        password: 'password123',
        role: 'Backend Developer',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        timezone: 'Asia/Kolkata',
      });
      await seedUserData(rahul._id);
    }
    sendTokenResponse(rahul, 200, res);
  } catch (error) {
    next(error);
  }
};

// @desc Auto-seed and login as System Administrator
// @route POST /api/auth/demo-admin
exports.demoAdminLogin = async (req, res, next) => {
  try {
    let admin = await User.findOne({ email: 'admin@devflow.local' });
    if (!admin) {
      admin = await User.create({
        name: 'Alex Mercer (Admin)',
        email: 'admin@devflow.local',
        password: 'adminpassword123',
        role: 'System Administrator',
        isAdmin: true,
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
        timezone: 'Asia/Kolkata',
      });
      await seedUserData(admin._id);
    } else if (!admin.isAdmin) {
      admin.isAdmin = true;
      admin.role = 'System Administrator';
      await admin.save();
    }
    sendTokenResponse(admin, 200, res);
  } catch (error) {
    next(error);
  }
};
