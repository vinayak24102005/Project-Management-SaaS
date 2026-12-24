const mongoose = require("mongoose");
const Task = require("../models/Tasks");
const Membership = require("../models/Membership");

const STATUSES = ["todo", "in-progress", "in-review", "done"];
const PRIORITIES = ["low", "medium", "high", "urgent"];
const SORT_FIELDS = ["createdAt", "updatedAt", "dueDate", "title"];

const isAdmin =(m) => ['admin', 'owner'].includes(m.role);

function canModify(membership, task) {
    if(isAdmin(membership)) return true;
    const me = String(req.user._id);
    return String(task.createdBy) === me || String(task.assignee) === me;
}
async function isActiveMember(userId, workspaceId) {
    if (!mongoose.Types.ObjectId.isValid(userId) )  return false;
    const m = await Membership.findOne({ user: userId, workspace: workspaceId, status: "active" });
    return !!m;
}
function setStatus(task, newStatus) {
    task.status = newStatus;
    task.completedAt = newStatus === "done" ? new Date() : null;
}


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
            project: projectId,
            workspace: workspaceId,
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

        const filter = { project: projectId, archivedAt: null };
        const tasks = await Task.find(filter).sort({ createdAt: -1 });

        return res.status(200).json(tasks);
    } catch (error) {
        return next(error);
    }
};
const getTask = async (req, res, next) => {
    try{
        const taskId = req.params.taskId;
        const projectId = req.project?._id;

        if (!mongoose.Types.ObjectId.isValid(taskId)) {
            return res.status(400).json({ message: 'Invalid task ID' });
        }
        const task = await Task.findOne({ _id: taskId, project: projectId, archivedAt: null });
        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }
        return res.status(200).json(task);
    }catch (error) {
        next(error);
    };
}
const updateTask = async (req, res, next) => {
    try {
        const taskId = req.params.taskId;
        const projectId = req.project?._id;

        if (!mongoose.Types.ObjectId.isValid(taskId)) return res.status(400).json({ message: 'Invalid task ID' });
        if (!mongoose.Types.ObjectId.isValid(projectId)) return res.status(400).json({ message: 'Invalid project ID' });

        const task = await Task.findOne({ _id: taskId, project: projectId, archivedAt: null });
        if (!task) return res.status(404).json({ message: 'Task not found' });

        if (!canModify(req.membership, task)) return res.status(403).json({ message: 'Access denied' });

        const { title, description, status, priority, assignee, dueDate } = req.body;

        if (title !== undefined && !title.trim()) return res.status(400).json({ message: 'Title cannot be empty' });
        if (title !== undefined) task.title = title;
        if (description !== undefined) task.description = description;
        if (status !== undefined) {
            if (!STATUSES.includes(status)) return res.status(400).json({ message: 'Invalid status value' });
            setStatus(task, status);
        }
        if (priority !== undefined) {
            if (!PRIORITIES.includes(priority)) return res.status(400).json({ message: 'Invalid priority value' });
            task.priority = priority;
        }
        if (assignee !== undefined) {
            if (assignee && !await isActiveMember(assignee, req.project.workspace)) {
                return res.status(400).json({ message: 'Assignee must be an active member of the workspace' });
            }
            task.assignee = assignee;
        }
        if (dueDate !== undefined) {
            if (dueDate && isNaN(Date.parse(dueDate))) return res.status(400).json({ message: 'Invalid due date' });
            task.dueDate = dueDate;
        }
        
        await task.save();
        return res.status(200).json(task);

    }catch (error) {
        next(error);
    }
}

const deleteTask = async (req, res, next) => {
    try {
        const taskId = req.params.taskId;
        const projectId = req.project?._id;

        if (!mongoose.Types.ObjectId.isValid(taskId)) return res.status(400).json({ message: 'Invalid task ID' });
        if (!mongoose.Types.ObjectId.isValid(projectId)) return res.status(400).json({ message: 'Invalid project ID' });

        const task = await Task.findOne({ _id: taskId, project: projectId, archivedAt: null });
        if (!task) return res.status(404).json({ message: 'Task not found' });

        if (!canModify(req.membership, task)) return res.status(403).json({ message: 'Access denied' });
        task.archivedAt = new Date();
        await task.save();
        return res.status(200).json({ message: 'Task deleted successfully' });
    }catch (error) {
        next(error);
    }
}
module.exports = {
    createTask,
    listTasks,
    getTask,
    updateTask,
    deleteTask
};