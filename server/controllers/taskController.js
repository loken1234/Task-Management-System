const Task = require('../models/Task');
const Project = require('../models/Project');
const Notification = require('../models/Notification');

// @GET /api/projects/:projectId/tasks
const getTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ projectId: req.params.projectId })
      .populate('assignees', 'name email avatar')
      .populate('createdBy', 'name email avatar')
      .sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @POST /api/tasks
const createTask = async (req, res) => {
  try {
    const { projectId, title, description, assignees, status, priority, dueDate } = req.body;
    if (!projectId || !title) return res.status(400).json({ message: 'Project and title required' });

    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    const isMember = project.members.some(m => m.toString() === req.user._id.toString());
    if (!isMember) return res.status(403).json({ message: 'Not a project member' });

    const task = await Task.create({
      projectId,
      title,
      description,
      assignees: assignees || [],
      status: status || 'todo',
      priority: priority || 'medium',
      dueDate: dueDate || null,
      createdBy: req.user._id,
    });

    const populated = await task.populate([
      { path: 'assignees', select: 'name email avatar' },
      { path: 'createdBy', select: 'name email avatar' },
    ]);

    // Notify each assignee
    if (assignees && assignees.length > 0) {
      for (const assigneeId of assignees) {
        if (assigneeId.toString() !== req.user._id.toString()) {
          const notif = await Notification.create({
            userId: assigneeId,
            message: `${req.user.name} assigned you a task: "${title}"`,
            type: 'task_assigned',
            link: `/projects/${projectId}`,
          });
          req.io.to(assigneeId.toString()).emit('notification', notif);
        }
      }
    }

    // Broadcast new task to project room
    req.io.to(projectId.toString()).emit('task_created', populated);

    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @GET /api/tasks/:id
const getTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignees', 'name email avatar')
      .populate('createdBy', 'name email avatar');
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json(task);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @PATCH /api/tasks/:id
const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    const { title, description, assignees, status, priority, dueDate } = req.body;

    // Notify new assignees
    if (assignees) {
      const previousAssignees = task.assignees.map(a => a.toString());
      for (const newAssignee of assignees) {
        if (!previousAssignees.includes(newAssignee.toString()) && newAssignee.toString() !== req.user._id.toString()) {
          const notif = await Notification.create({
            userId: newAssignee,
            message: `${req.user.name} assigned you to task: "${task.title}"`,
            type: 'task_assigned',
            link: `/projects/${task.projectId}`,
          });
          req.io.to(newAssignee.toString()).emit('notification', notif);
        }
      }
      task.assignees = assignees;
    }

    task.title = title ?? task.title;
    task.description = description ?? task.description;
    task.status = status ?? task.status;
    task.priority = priority ?? task.priority;
    task.dueDate = dueDate !== undefined ? dueDate : task.dueDate;

    await task.save();

    const populated = await task.populate([
      { path: 'assignees', select: 'name email avatar' },
      { path: 'createdBy', select: 'name email avatar' },
    ]);

    // Broadcast update to project room
    req.io.to(task.projectId.toString()).emit('task_updated', populated);

    res.json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @DELETE /api/tasks/:id
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    const projectId = task.projectId.toString();
    await task.deleteOne();

    req.io.to(projectId).emit('task_deleted', { taskId: req.params.id });

    res.json({ message: 'Task deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getTasks, createTask, getTask, updateTask, deleteTask };
