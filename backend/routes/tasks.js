const express = require('express');
const storage = require('../utils/storage');
const { authenticate, authorize } = require('../middleware/auth');
const { validate, taskSchema, updateTaskSchema } = require('../middleware/validation');

const router = express.Router();

/**
 * @swagger
 * /tasks:
 *   get:
 *     summary: Get all tasks
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Tasks retrieved successfully
 */
router.get('/', authenticate, async (req, res) => {
  try {
    const { status, priority } = req.query;
    
    let query = {};
    
    // Users can only see their own tasks, admins can see all
    if (req.user.role !== 'admin') {
      query.createdBy = req.user._id;
    }
    
    if (status) query.status = status;
    if (priority) query.priority = priority;

    const tasks = storage.findTasks(query);

    // Add user info to tasks
    const tasksWithUsers = tasks.map(task => {
      const createdBy = storage.findUserById(task.createdBy);
      const assignedTo = task.assignedTo ? storage.findUserById(task.assignedTo) : null;
      
      return {
        ...task,
        createdBy: createdBy ? { _id: createdBy._id, name: createdBy.name, email: createdBy.email } : null,
        assignedTo: assignedTo ? { _id: assignedTo._id, name: assignedTo.name, email: assignedTo.email } : null
      };
    });

    res.json({
      success: true,
      data: {
        tasks: tasksWithUsers,
        pagination: {
          current: 1,
          pages: 1,
          total: tasksWithUsers.length
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

/**
 * @swagger
 * /tasks/{id}:
 *   get:
 *     summary: Get task by ID
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Task retrieved successfully
 */
router.get('/:id', authenticate, async (req, res) => {
  try {
    const task = storage.findTaskById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    // Check permissions
    if (req.user.role !== 'admin' && task.createdBy != req.user._id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Add user info
    const createdBy = storage.findUserById(task.createdBy);
    const assignedTo = task.assignedTo ? storage.findUserById(task.assignedTo) : null;
    
    const taskWithUsers = {
      ...task,
      createdBy: createdBy ? { _id: createdBy._id, name: createdBy.name, email: createdBy.email } : null,
      assignedTo: assignedTo ? { _id: assignedTo._id, name: assignedTo.name, email: assignedTo.email } : null
    };

    res.json({
      success: true,
      data: { task: taskWithUsers }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

/**
 * @swagger
 * /tasks:
 *   post:
 *     summary: Create a new task
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               status:
 *                 type: string
 *                 enum: [pending, in-progress, completed]
 *               priority:
 *                 type: string
 *                 enum: [low, medium, high]
 *               dueDate:
 *                 type: string
 *                 format: date
 *               assignedTo:
 *                 type: string
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       201:
 *         description: Task created successfully
 */
router.post('/', authenticate, validate(taskSchema), async (req, res) => {
  try {
    const taskData = {
      ...req.body,
      createdBy: req.user._id
    };

    const task = storage.createTask(taskData);
    
    // Add user info
    const createdBy = storage.findUserById(task.createdBy);
    const assignedTo = task.assignedTo ? storage.findUserById(task.assignedTo) : null;
    
    const taskWithUsers = {
      ...task,
      createdBy: createdBy ? { _id: createdBy._id, name: createdBy.name, email: createdBy.email } : null,
      assignedTo: assignedTo ? { _id: assignedTo._id, name: assignedTo.name, email: assignedTo.email } : null
    };

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: { task: taskWithUsers }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

/**
 * @swagger
 * /tasks/{id}:
 *   put:
 *     summary: Update task by ID
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Task updated successfully
 */
router.put('/:id', authenticate, validate(updateTaskSchema), async (req, res) => {
  try {
    const task = storage.findTaskById(req.params.id);
    
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    // Check permissions
    if (req.user.role !== 'admin' && task.createdBy != req.user._id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const updatedTask = storage.updateTask(req.params.id, req.body);
    
    // Add user info
    const createdBy = storage.findUserById(updatedTask.createdBy);
    const assignedTo = updatedTask.assignedTo ? storage.findUserById(updatedTask.assignedTo) : null;
    
    const taskWithUsers = {
      ...updatedTask,
      createdBy: createdBy ? { _id: createdBy._id, name: createdBy.name, email: createdBy.email } : null,
      assignedTo: assignedTo ? { _id: assignedTo._id, name: assignedTo.name, email: assignedTo.email } : null
    };

    res.json({
      success: true,
      message: 'Task updated successfully',
      data: { task: taskWithUsers }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

/**
 * @swagger
 * /tasks/{id}:
 *   delete:
 *     summary: Delete task by ID
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Task deleted successfully
 */
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const task = storage.findTaskById(req.params.id);
    
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    // Check permissions
    if (req.user.role !== 'admin' && task.createdBy != req.user._id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    storage.deleteTask(req.params.id);

    res.json({
      success: true,
      message: 'Task deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;