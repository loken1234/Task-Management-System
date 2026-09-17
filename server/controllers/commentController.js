const Comment = require('../models/Comment');
const Task = require('../models/Task');
const Notification = require('../models/Notification');

// @GET /api/tasks/:taskId/comments
const getComments = async (req, res) => {
  try {
    const comments = await Comment.find({ taskId: req.params.taskId })
      .populate('userId', 'name email avatar')
      .sort({ createdAt: 1 });
    res.json(comments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @POST /api/tasks/:taskId/comments
const addComment = async (req, res) => {
  try {
    const { content } = req.body;
    if (!content) return res.status(400).json({ message: 'Comment content required' });

    const task = await Task.findById(req.params.taskId);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    const comment = await Comment.create({
      taskId: req.params.taskId,
      userId: req.user._id,
      content,
    });

    const populated = await comment.populate('userId', 'name email avatar');

    // Notify task assignees about new comment
    for (const assigneeId of task.assignees) {
      if (assigneeId.toString() !== req.user._id.toString()) {
        const notif = await Notification.create({
          userId: assigneeId,
          message: `${req.user.name} commented on task: "${task.title}"`,
          type: 'comment_added',
          link: `/projects/${task.projectId}`,
        });
        req.io.to(assigneeId.toString()).emit('notification', notif);
      }
    }

    // Broadcast comment to project room
    req.io.to(task.projectId.toString()).emit('new_comment', {
      taskId: req.params.taskId,
      comment: populated,
    });

    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @PATCH /api/comments/:id
const editComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });
    if (comment.userId.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });

    comment.content = req.body.content || comment.content;
    await comment.save();
    const populated = await comment.populate('userId', 'name email avatar');
    res.json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @DELETE /api/comments/:id
const deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });
    if (comment.userId.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });

    await comment.deleteOne();
    res.json({ message: 'Comment deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getComments, addComment, editComment, deleteComment };
