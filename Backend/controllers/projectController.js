const Project = require('../models/Project');
const Task = require('../models/Task');

// @desc Get all projects with auto-calculated progress
// @route GET /api/projects
exports.getProjects = async (req, res, next) => {
  try {
    const projects = await Project.find({ userId: req.user._id }).sort({ updatedAt: -1 });

    // Calculate real dynamic progress from linked tasks
    const projectsWithProgress = await Promise.all(
      projects.map(async (project) => {
        const totalTasks = await Task.countDocuments({ projectId: project._id, userId: req.user._id });
        const completedTasks = await Task.countDocuments({
          projectId: project._id,
          userId: req.user._id,
          status: 'Done',
        });

        // Also take milestones into account
        const totalMilestones = project.milestones.length;
        const completedMilestones = project.milestones.filter((m) => m.completed).length;

        let calculatedProgress = 0;
        if (totalTasks > 0) {
          calculatedProgress = Math.round((completedTasks / totalTasks) * 100);
        } else if (totalMilestones > 0) {
          calculatedProgress = Math.round((completedMilestones / totalMilestones) * 100);
        } else {
          calculatedProgress = project.status === 'Completed' ? 100 : project.status === 'In Progress' ? 50 : 10;
        }

        return {
          ...project.toObject(),
          stats: {
            totalTasks,
            completedTasks,
            totalMilestones,
            completedMilestones,
            progressPercentage: calculatedProgress,
          },
        };
      })
    );

    res.status(200).json({
      success: true,
      count: projectsWithProgress.length,
      projects: projectsWithProgress,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Create project
// @route POST /api/projects
exports.createProject = async (req, res, next) => {
  try {
    const project = await Project.create({
      ...req.body,
      userId: req.user._id,
    });

    res.status(201).json({
      success: true,
      project,
      message: 'Project created successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get project details with linked tasks
// @route GET /api/projects/:id
exports.getProjectById = async (req, res, next) => {
  try {
    const project = await Project.findOne({ _id: req.params.id, userId: req.user._id });

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    const tasks = await Task.find({ projectId: project._id, userId: req.user._id });
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.status === 'Done').length;
    const progressPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    res.status(200).json({
      success: true,
      project: {
        ...project.toObject(),
        tasks,
        stats: {
          totalTasks,
          completedTasks,
          progressPercentage,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc Update project
// @route PATCH /api/projects/:id
exports.updateProject = async (req, res, next) => {
  try {
    let project = await Project.findOne({ _id: req.params.id, userId: req.user._id });

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    const updates = { ...req.body };
    delete updates.userId;

    project = await Project.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      updates,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      project,
      message: 'Project updated successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc Delete project
// @route DELETE /api/projects/:id
exports.deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findOneAndDelete({ _id: req.params.id, userId: req.user._id });

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    // Unlink tasks
    await Task.updateMany({ projectId: req.params.id, userId: req.user._id }, { $set: { projectId: null } });

    res.status(200).json({
      success: true,
      message: 'Project deleted successfully and linked tasks unlinked',
    });
  } catch (error) {
    next(error);
  }
};
