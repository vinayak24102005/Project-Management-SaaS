const {
    addComment,
    listComments,
    editComment,
    deleteComment,
    listActivities,
    listNotifications,
    markRead,
    markAllRead,
} = require('../controllers/collaborationController');

const router = require('express').Router();
const { protect } = require('../middleware/authMiddleware');
const { AuthWorkspace } = require('../middleware/workspaceMiddleware');
const taskAccess = require('../middleware/taskAccess');
const commentAccess = require('../middleware/commentAccess');

// Comments (a comment always belongs to a task, so the task id is in the URL)
router.post('/tasks/:taskId/comments', protect, taskAccess, addComment);
router.get('/tasks/:taskId/comments', protect, taskAccess, listComments);
router.put('/comments/:commentId', protect, commentAccess, editComment);
router.delete('/comments/:commentId', protect, commentAccess, deleteComment);

// Activity feed for a workspace (any active member)
router.get('/activities/:workspaceId', protect, AuthWorkspace, listActivities);

// Notifications belong to the logged-in user (no workspace needed).
// Optional filters: ?unread=true&workspaceId=<id>
router.get('/notifications', protect, listNotifications);
router.put('/notifications/read-all', protect, markAllRead);
router.put('/notifications/:notificationId/read', protect, markRead);

module.exports = router;
