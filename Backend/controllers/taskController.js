const Task = require('../models/Task');

// @desc Get all tasks with search, filter, and pagination
// @route GET /api/tasks
exports.getTasks = async (req, res, next) => {
  try {
    const {
      search,
      priority,
      status,
      category,
      projectId,
      isOverdue,
      sortBy = 'createdAt',
      order = 'desc',
      page = 1,
      limit = 100,
    } = req.query;

    const query = { userId: req.user._id };

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } },
      ];
    }

    if (priority) query.priority = priority;
    if (status) query.status = status;
    if (category) query.category = category;
    if (projectId) query.projectId = projectId;

    if (isOverdue === 'true') {
      query.dueDate = { $lt: new Date() };
      query.status = { $ne: 'Done' };
    }

    const sortOptions = {};
    sortOptions[sortBy] = order === 'asc' ? 1 : -1;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [tasks, total] = await Promise.all([
      Task.find(query)
        .populate('projectId', 'name color')
        .sort(sortOptions)
        .skip(skip)
        .limit(parseInt(limit)),
      Task.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      count: tasks.length,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
      tasks,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Create task
// @route POST /api/tasks
exports.createTask = async (req, res, next) => {
  try {
    const payload = { ...req.body };
    delete payload.userId;
    payload.completedAt = payload.status === 'Done' ? new Date() : null;

    const task = await Task.create({
      ...payload,
      userId: req.user._id,
    });

    const populatedTask = await Task.findById(task._id).populate('projectId', 'name color');

    res.status(201).json({
      success: true,
      task: populatedTask,
      message: 'Task created successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get single task
// @route GET /api/tasks/:id
exports.getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, userId: req.user._id }).populate(
      'projectId',
      'name color'
    );

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    res.status(200).json({ success: true, task });
  } catch (error) {
    next(error);
  }
};

// @desc Update task
// @route PATCH /api/tasks/:id
exports.updateTask = async (req, res, next) => {
  try {
    let task = await Task.findOne({ _id: req.params.id, userId: req.user._id });

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    const updates = { ...req.body };
    delete updates.userId;

    if (updates.status !== undefined) {
      if (updates.status === 'Done' && task.status !== 'Done') {
        updates.completedAt = new Date();
      } else if (updates.status !== 'Done') {
        updates.completedAt = null;
      }
    }

    task = await Task.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      updates,
      { new: true, runValidators: true }
    ).populate('projectId', 'name color');

    res.status(200).json({
      success: true,
      task,
      message: 'Task updated successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc Delete task
// @route DELETE /api/tasks/:id
exports.deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, userId: req.user._id });

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc Bulk actions on tasks
// @route PATCH /api/tasks/bulk
exports.bulkUpdateTasks = async (req, res, next) => {
  try {
    const { taskIds, action, value } = req.body;

    if (!taskIds || !Array.isArray(taskIds) || taskIds.length === 0) {
      return res.status(400).json({ success: false, message: 'Please provide task IDs' });
    }

    if (action === 'delete') {
      await Task.deleteMany({ _id: { $in: taskIds }, userId: req.user._id });
      return res.status(200).json({ success: true, message: `${taskIds.length} tasks deleted` });
    }

    if (action === 'status') {
      await Task.updateMany(
        { _id: { $in: taskIds }, userId: req.user._id },
        {
          $set: {
            status: value,
            completedAt: value === 'Done' ? new Date() : null,
          },
        }
      );
      return res.status(200).json({ success: true, message: `Tasks updated to ${value}` });
    }

    if (action === 'priority') {
      await Task.updateMany(
        { _id: { $in: taskIds }, userId: req.user._id },
        { $set: { priority: value } }
      );
      return res.status(200).json({ success: true, message: `Tasks priority set to ${value}` });
    }

    res.status(400).json({ success: false, message: 'Invalid bulk action' });
  } catch (error) {
    next(error);
  }
};
