const mongoose = require('mongoose');
const Task = require('../models/Tasks');
const Membership = require('../models/Membership');

// Loads the task from :taskId and checks the caller is an active member of the
// task's workspace. If a project was already loaded (AuthProject), the task must
// belong to it. Non-members get 404 so IDs can't be probed.
const taskAccess = async (req, res, next) => {
    try {
        if (!req.user?._id) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        const { taskId } = req.params;
        if (!taskId || !mongoose.isValidObjectId(taskId)) {
            return res.status(404).json({ message: 'Task not found' });
        }

        const task = await Task.findById(taskId);
        if (!task || task.archivedAt) {
            return res.status(404).json({ message: 'Task not found' });
        }

        if (req.project?._id && String(task.project) !== String(req.project._id)) {
            return res.status(404).json({ message: 'Task not found' });
        }

        const membership = await Membership.findOne({
            user: req.user._id,
            workspace: task.workspace,
            status: 'active',
        });
        if (!membership) {
            return res.status(404).json({ message: 'Task not found' });
        }

        req.task = task;
        req.membership = membership;
        return next();
    } catch (error) {
        return next(error);
    }
};

module.exports = taskAccess;
