const mongoose = require('mongoose');
const Task = require('../models/Tasks');
const Membership = require('../models/Membership');

const taskAccess = async (req, res, next) => {
    try {
        const taskId = req.params;
        if (!mongoose.Types.ObjectId.isValid(taskId)) {
            return res.status(400).json({ message: 'Invalid task ID' });
        }
        const task = await Task.findById(taskId);
        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }
        const membership = await Membership.findOne({
            userId: req.user._id,
            workspaceId: task.workspaceId,
            status: 'active',
        });
        if (!membership) {
            return res.status(403).json({ message: 'Access denied' });
        }
        req.task = task;
        req.membership = membership;
        next();
    }catch (error) {
        next(error);
    }
}

module.exports = taskAccess;