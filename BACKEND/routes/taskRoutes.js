const express = require('express');
const router = express.Router();
const {
  getTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
  getAllTasksAdmin,
} = require('../controllers/taskController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { cache } = require('../middleware/cacheMiddleware');
const { taskValidation, updateTaskValidation } = require('../validators/taskValidators');

// All routes require authentication
router.use(protect);

router
  .route('/')
  .get(cache(300), getTasks)
  .post(taskValidation, createTask);

router
  .route('/:id')
  .get(getTask)
  .put(updateTaskValidation, updateTask)
  .delete(deleteTask);

// Admin-only route
router.get('/admin/all', authorize('admin'), getAllTasksAdmin);

module.exports = router;