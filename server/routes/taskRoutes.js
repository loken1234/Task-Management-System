const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { createTask, getTask, updateTask, deleteTask } = require('../controllers/taskController');
const { getComments, addComment } = require('../controllers/commentController');

router.post('/', protect, createTask);
router.get('/:id', protect, getTask);
router.patch('/:id', protect, updateTask);
router.delete('/:id', protect, deleteTask);
router.get('/:taskId/comments', protect, getComments);
router.post('/:taskId/comments', protect, addComment);

module.exports = router;
