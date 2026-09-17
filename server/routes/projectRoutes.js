const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  getProjects,
  createProject,
  getProject,
  updateProject,
  deleteProject,
  inviteMember,
  removeMember,
} = require('../controllers/projectController');
const { getTasks } = require('../controllers/taskController');

router.get('/', protect, getProjects);
router.post('/', protect, createProject);
router.get('/:id', protect, getProject);
router.patch('/:id', protect, updateProject);
router.delete('/:id', protect, deleteProject);
router.post('/:id/invite', protect, inviteMember);
router.delete('/:id/member/:userId', protect, removeMember);
router.get('/:projectId/tasks', protect, getTasks);

module.exports = router;
