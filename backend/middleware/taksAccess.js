const mongoose = require('mongoose');
const Task = require('../models/Tasks');
const Membership = require('../models/Membership');

const taskAccess = async (req, res, next) => {
    try {
        if (!req.user?._id) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        const { taskId } = req.params;
        if (!taskId || !mongoose.Types.ObjectId.isValid(taskId)) {
            return res.status(400).json({ message: 'Invalid task ID' });
        }

        const task = await Task.findById(taskId);
        if (!task || task.archivedAt) {
            return res.status(404).json({ message: 'Task not found' });
        }

        const projectRef = task.projectId || task.project;
        if (req.project?._id && projectRef && String(projectRef) !== String(req.project._id)) {
            return res.status(404).json({ message: 'Task not found in this project' });
        }

        const workspaceRef = task.workspaceId || task.workspace;
        const membership = await Membership.findOne({
            user: req.user._id,
            workspace: workspaceRef,
            status: 'active',
        });

        if (!membership) {
            return res.status(403).json({ message: 'Access denied' });
        }

        req.task = task;
        req.membership = membership;
        return next();
    } catch (error) {
        return next(error);
    }
};

module.exports = taskAccess;