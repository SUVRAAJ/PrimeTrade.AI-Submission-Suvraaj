const Task = require('../models/Task.models');
const { createError, sendSuccess } = require('../utils/errorHelper');
const { invalidateUserCache } = require('../middleware/cacheMiddleware');

// @route   GET /api/v1/tasks
// @access  Private
const getTasks = async (req, res, next) => {
  try {
    const { status, priority, page = 1, limit = 20 } = req.query;

    const filter = { user: req.user._id };
    if (status) filter.status = status;
    if (priority) filter.priority = priority;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [tasks, total] = await Promise.all([
      Task.find(filter).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)),
      Task.countDocuments(filter),
    ]);

    res.json({
      success: true,
      count: tasks.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      tasks,
    });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/v1/tasks/:id
// @access  Private
const getTask = async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) return next(createError(404, 'Task not found.'));

    sendSuccess(res, 200, 'Task fetched.', { task });
  } catch (error) {
    next(error);
  }
};

// @route   POST /api/v1/tasks
// @access  Private
const createTask = async (req, res, next) => {
  try {
    const { title, description, status, priority, dueDate } = req.body;

    const task = await Task.create({
      title,
      description,
      status,
      priority,
      dueDate: dueDate || null,
      user: req.user._id,
    });

    await invalidateUserCache(req.user._id);
    sendSuccess(res, 201, 'Task created.', { task });
  } catch (error) {
    next(error);
  }
};

// @route   PUT /api/v1/tasks/:id
// @access  Private
const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) return next(createError(404, 'Task not found.'));

    const { title, description, status, priority, dueDate } = req.body;

    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (status !== undefined) task.status = status;
    if (priority !== undefined) task.priority = priority;
    if (dueDate !== undefined) task.dueDate = dueDate || null;

    await task.save();
    await invalidateUserCache(req.user._id);
    sendSuccess(res, 200, 'Task updated.', { task });
  } catch (error) {
    next(error);
  }
};

// @route   DELETE /api/v1/tasks/:id
// @access  Private
const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!task) return next(createError(404, 'Task not found.'));

    await invalidateUserCache(req.user._id);
    sendSuccess(res, 200, 'Task deleted.');
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/v1/tasks/admin/all  (admin only)
// @access  Private/Admin
const getAllTasksAdmin = async (req, res, next) => {
  try {
    const tasks = await Task.find().populate('user', 'name email').sort({ createdAt: -1 });
    res.json({ success: true, count: tasks.length, tasks });
  } catch (error) {
    next(error);
  }
};

module.exports = { getTasks, getTask, createTask, updateTask, deleteTask, getAllTasksAdmin };