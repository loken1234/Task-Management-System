const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { getNotifications, markRead, markAllRead, clearAll } = require('../controllers/notificationController');

router.get('/', protect, getNotifications);

// IMPORTANT: specific named routes MUST come before wildcard /:id routes
router.patch('/mark-all-read', protect, markAllRead);
router.delete('/clear', protect, clearAll);
router.patch('/:id/read', protect, markRead);

module.exports = router;
