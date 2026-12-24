const mongoose = require("mongoose");
const Task = require("../models/Tasks");
const Membership = require("../models/Membership");

const STATUSES = ["todo", "in-progress", "in-review", "done"];
const PRIORITIES = ["low", "medium", "high", "urgent"];
const SORT_FIELDS = ["createdAt", "updatedAt", "dueDate", "title"];

const createTask = async (req, res, next) => {
    try {
        const { title, description, status, priority, assignee, dueDate } = req.body;

        if(!title || !title.trim()) return res.status(400).json({ message: "Title is required" });
        if(priority && !PRIORITIES.includes(priority)) return res.status(400).json({ message: "Invalid priority value" });
        if(status && !STATUSES.includes(status)) return res.status(400).json({ message: "Invalid status value" });
        if(dueDate && isNaN(Date.parse(dueDate))) return res.status(400).json({ message: "Invalid due date" });

        const workspaceId = req.project?.workspace;
        const projectId = req.params.projectId;

        if (!mongoose.Types.ObjectId.isValid(projectId)) {
            return res.status(400).json({ message: 'Invalid project ID' });
        }
        if (!mongoose.Types.ObjectId.isValid(workspaceId)) {
            return res.status(400).json({ message: 'Invalid workspace ID' });
        }

        const task = await Task.create({
            projectId,
            workspaceId,
            title,
            description,
            status: status || "todo",
            priority: priority || "medium",
            assignee: assignee || null,
            createdBy: req.user._id,
            dueDate: dueDate || null,
        });
        res.status(201).json(task);
    }catch (error) {
        next(error);
    }
}
const listTasks = async (req, res, next) => {
    try {
        const projectId = req.project?._id ;

        if (!projectId || !mongoose.Types.ObjectId.isValid(projectId)) {
            return res.status(400).json({ message: 'Invalid project ID' });
        }

        const filter = { projectId, archivedAt: false };
        const tasks = await Task.find(filter).sort({ createdAt: -1 });

        return res.status(200).json(tasks);
    } catch (error) {
        return next(error);
    }
};
module.exports = {
    createTask,
    listTasks,
};