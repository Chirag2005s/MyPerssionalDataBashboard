const LearningRoadmap = require('../models/LearningRoadmap');

// @desc Get all roadmaps with progress stats
// @route GET /api/roadmaps
exports.getRoadmaps = async (req, res, next) => {
  try {
    const roadmaps = await LearningRoadmap.find({ userId: req.user._id }).sort({ createdAt: 1 });

    const roadmapsWithStats = roadmaps.map((rm) => {
      const totalTopics = rm.topics.length;
      const masteredTopics = rm.topics.filter((t) => t.status === 'Mastered').length;
      const inProgressTopics = rm.topics.filter((t) => t.status === 'In Progress').length;
      const progressPercentage =
        totalTopics > 0 ? Math.round(((masteredTopics + inProgressTopics * 0.5) / totalTopics) * 100) : 0;

      return {
        ...rm.toObject(),
        stats: {
          totalTopics,
          masteredTopics,
          inProgressTopics,
          progressPercentage,
        },
      };
    });

    res.status(200).json({
      success: true,
      count: roadmapsWithStats.length,
      roadmaps: roadmapsWithStats,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Create roadmap
// @route POST /api/roadmaps
exports.createRoadmap = async (req, res, next) => {
  try {
    const roadmap = await LearningRoadmap.create({
      ...req.body,
      userId: req.user._id,
      isCustom: true,
    });

    res.status(201).json({
      success: true,
      roadmap,
      message: 'Learning roadmap created successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc Update roadmap or topic status
// @route PATCH /api/roadmaps/:id
exports.updateRoadmap = async (req, res, next) => {
  try {
    let roadmap = await LearningRoadmap.findOne({ _id: req.params.id, userId: req.user._id });

    if (!roadmap) {
      return res.status(404).json({ success: false, message: 'Roadmap not found' });
    }

    const updates = { ...req.body };
    delete updates.userId;

    roadmap = await LearningRoadmap.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      updates,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      roadmap,
      message: 'Roadmap updated successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc Delete roadmap
// @route DELETE /api/roadmaps/:id
exports.deleteRoadmap = async (req, res, next) => {
  try {
    const roadmap = await LearningRoadmap.findOneAndDelete({ _id: req.params.id, userId: req.user._id });

    if (!roadmap) {
      return res.status(404).json({ success: false, message: 'Roadmap not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Roadmap deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
