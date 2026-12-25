const mongoose = require("mongoose");
const Task = require("../models/Tasks");
const Membership = require("../models/Membership");
const { Activity, Notification } = require("../models/Collaboration");

const STATUSES = ["todo", "in-progress", "in-review", "done"];
const PRIORITIES = ["low", "medium", "high", "urgent"];
const SORT_FIELDS = ["createdAt", "updatedAt", "dueDate", "title"];

// Logging must never break the main request
const logActivity = (data) =>
    Activity.create(data).catch((err) => console.error("Activity failed:", err.message));
const notify = (data) =>
    Notification.create(data).catch((err) => console.error("Notification failed:", err.message));

const isAdmin = (m) => ["admin", "owner"].includes(m?.role);

// Policy: owners/admins manage every task. Members manage tasks they created
// or that are assigned to them.
function canModify(req, task) {
    if (isAdmin(req.membership)) return true;
    const me = String(req.user._id);
    return String(task.createdBy) === me || (task.assignee && String(task.assignee) === me);
}

async function isActiveMember(userId, workspaceId) {
    if (!mongoose.isValidObjectId(userId)) return false;
    const m = await Membership.findOne({ user: userId, workspace: workspaceId, status: "active" });
    return !!m;
}

function setStatus(task, newStatus) {
    task.status = newStatus;
    task.completedAt = newStatus === "done" ? new Date() : null;
}

const createTask = async (req, res, next) => {
    try {
        const { title, description, status, priority, assignee, dueDate } = req.body || {};

        if (typeof title !== "string" || !title.trim()) return res.status(400).json({ message: "Title is required" });
        if (priority && !PRIORITIES.includes(priority)) return res.status(400).json({ message: "Invalid priority value" });
        if (status && !STATUSES.includes(status)) return res.status(400).json({ message: "Invalid status value" });
        if (dueDate && isNaN(Date.parse(dueDate))) return res.status(400).json({ message: "Invalid due date" });

        // workspace always comes from the verified project, never from the request body
        const workspaceId = req.project.workspace;

        if (assignee && !(await isActiveMember(assignee, workspaceId))) {
            return res.status(400).json({ message: "Assignee must be an active member of this workspace" });
        }

        const task = new Task({
            project: req.project._id,
            workspace: workspaceId,
            title: title.trim(),
            description,
            priority: priority || "medium",
            assignee: assignee || null,
            createdBy: req.user._id,
            dueDate: dueDate || null,
        });
        setStatus(task, status || "todo");
        await task.save();

        await logActivity({
            workspace: workspaceId,
            actor: req.user._id,
            action: "task.created",
            resourceType: "task",
            resource: task._id,
            summary: `${req.user.name} created task "${task.title}"`,
        });

        if (task.assignee && String(task.assignee) !== String(req.user._id)) {
            await notify({
                recipient: task.assignee,
                workspace: workspaceId,
                type: "task_assigned",
                message: `${req.user.name} assigned you "${task.title}"`,
                resourceType: "task",
                resource: task._id,
            });
        }

        return res.status(201).json(task);
    } catch (error) {
        return next(error);
    }
};

// Filters: status, priority, assignee (id or "me"), dueBefore, dueAfter
// Sorting: sortBy (createdAt|updatedAt|dueDate|title), order (asc|desc)
// Pagination: page, limit (max 100)
const listTasks = async (req, res, next) => {
    try {
        const { status, priority, assignee, dueBefore, dueAfter, sortBy = "createdAt", order = "desc" } = req.query;
        const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
        const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);

        const filter = { project: req.project._id, archivedAt: null };

        if (status) {
            if (!STATUSES.includes(status)) return res.status(400).json({ message: "Invalid status filter" });
            filter.status = status;
        }
        if (priority) {
            if (!PRIORITIES.includes(priority)) return res.status(400).json({ message: "Invalid priority filter" });
            filter.priority = priority;
        }
        if (assignee) {
            const id = assignee === "me" ? req.user._id : assignee;
            if (!mongoose.isValidObjectId(id)) return res.status(400).json({ message: "Invalid assignee filter" });
            filter.assignee = id;
        }
        if (dueBefore || dueAfter) {
            filter.dueDate = {};
            if (dueBefore) {
                if (isNaN(Date.parse(dueBefore))) return res.status(400).json({ message: "Invalid dueBefore date" });
                filter.dueDate.$lte = new Date(dueBefore);
            }
            if (dueAfter) {
                if (isNaN(Date.parse(dueAfter))) return res.status(400).json({ message: "Invalid dueAfter date" });
                filter.dueDate.$gte = new Date(dueAfter);
            }
        }
        if (!SORT_FIELDS.includes(sortBy)) return res.status(400).json({ message: "Invalid sort field" });

        const [tasks, total] = await Promise.all([
            Task.find(filter)
                .sort({ [sortBy]: order === "asc" ? 1 : -1, _id: 1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .populate("assignee", "name email"),
            Task.countDocuments(filter),
        ]);

        return res.status(200).json({ tasks, page, limit, total, totalPages: Math.ceil(total / limit) });
    } catch (error) {
        return next(error);
    }
};

const getTask = async (req, res, next) => {
    try {
        await req.task.populate([
            { path: "assignee", select: "name email" },
            { path: "createdBy", select: "name email" },
        ]);
        return res.status(200).json(req.task);
    } catch (error) {
        return next(error);
    }
};

// Updates title, description, priority, dueDate and status.
// Assignee has its own endpoint because it has stricter permissions.
const updateTask = async (req, res, next) => {
    try {
        const task = req.task;
        if (!canModify(req, task)) return res.status(403).json({ message: "Access denied" });

        const { title, description, status, priority, dueDate, assignee } = req.body || {};

        if (assignee !== undefined) {
            return res.status(400).json({ message: "Use the assignee endpoint to change the assignee" });
        }
        if (title !== undefined && (typeof title !== "string" || !title.trim())) {
            return res.status(400).json({ message: "Title cannot be empty" });
        }
        if (status !== undefined && !STATUSES.includes(status)) {
            return res.status(400).json({ message: "Invalid status value" });
        }
        if (priority !== undefined && !PRIORITIES.includes(priority)) {
            return res.status(400).json({ message: "Invalid priority value" });
        }
        if (dueDate && isNaN(Date.parse(dueDate))) {
            return res.status(400).json({ message: "Invalid due date" });
        }

        const oldStatus = task.status;
        const oldDue = task.dueDate ? task.dueDate.getTime() : null;

        if (title !== undefined) task.title = title.trim();
        if (description !== undefined) task.description = description;
        if (priority !== undefined) task.priority = priority;
        if (status !== undefined) setStatus(task, status);
        if (dueDate !== undefined) task.dueDate = dueDate || null;

        await task.save();

        if (status !== undefined && status !== oldStatus) {
            await logActivity({
                workspace: task.workspace,
                actor: req.user._id,
                action: "task.status_changed",
                resourceType: "task",
                resource: task._id,
                summary: `${req.user.name} moved "${task.title}" to ${status}`,
            });
        }
        const newDue = task.dueDate ? task.dueDate.getTime() : null;
        if (dueDate !== undefined && newDue !== oldDue) {
            await logActivity({
                workspace: task.workspace,
                actor: req.user._id,
                action: "task.due_changed",
                resourceType: "task",
                resource: task._id,
                summary: `${req.user.name} changed the due date of "${task.title}"`,
            });
        }

        return res.status(200).json(task);
    } catch (error) {
        return next(error);
    }
};

const updateStatus = async (req, res, next) => {
    try {
        const task = req.task;
        if (!canModify(req, task)) return res.status(403).json({ message: "Access denied" });

        const { status } = req.body || {};
        if (!status || !STATUSES.includes(status)) {
            return res.status(400).json({ message: "Invalid status value" });
        }

        setStatus(task, status); // must change the SAME document we save below
        await task.save();

        await logActivity({
            workspace: task.workspace,
            actor: req.user._id,
            action: "task.status_changed",
            resourceType: "task",
            resource: task._id,
            summary: `${req.user.name} moved "${task.title}" to ${status}`,
        });

        return res.status(200).json(task);
    } catch (error) {
        return next(error);
    }
};

// Owners/admins and the task creator can assign. Send { "assignee": null } to unassign.
const updateAssignee = async (req, res, next) => {
    try {
        const task = req.task;
        const isCreator = String(task.createdBy) === String(req.user._id);
        if (!isCreator && !isAdmin(req.membership)) {
            return res.status(403).json({ message: "Only the task creator or workspace admins can change the assignee" });
        }

        const { assignee } = req.body || {};
        if (assignee === undefined) {
            return res.status(400).json({ message: "assignee is required (use null to unassign)" });
        }

        if (assignee === null) {
            task.assignee = null;
        } else {
            if (!(await isActiveMember(assignee, task.workspace))) {
                return res.status(400).json({ message: "Assignee must be an active member of the workspace" });
            }
            task.assignee = assignee;
        }

        await task.save();

        await logActivity({
            workspace: task.workspace,
            actor: req.user._id,
            action: "task.assigned",
            resourceType: "task",
            resource: task._id,
            summary: assignee
                ? `${req.user.name} assigned "${task.title}"`
                : `${req.user.name} unassigned "${task.title}"`,
        });

        if (assignee && String(assignee) !== String(req.user._id)) {
            await notify({
                recipient: assignee,
                workspace: task.workspace,
                type: "task_assigned",
                message: `${req.user.name} assigned you "${task.title}"`,
                resourceType: "task",
                resource: task._id,
            });
        }

        return res.status(200).json({ task, message: "Assignee updated successfully" });
    } catch (error) {
        return next(error);
    }
};

// Soft delete (archive). Owners/admins and the task creator only.
const deleteTask = async (req, res, next) => {
    try {
        const task = req.task;
        const isCreator = String(task.createdBy) === String(req.user._id);
        if (!isCreator && !isAdmin(req.membership)) {
            return res.status(403).json({ message: "Access denied" });
        }

        task.archivedAt = new Date();
        await task.save();

        await logActivity({
            workspace: task.workspace,
            actor: req.user._id,
            action: "task.archived",
            resourceType: "task",
            resource: task._id,
            summary: `${req.user.name} deleted task "${task.title}"`,
        });

        return res.status(200).json({ message: "Task deleted successfully" });
    } catch (error) {
        return next(error);
    }
};

module.exports = {
    createTask,
    listTasks,
    getTask,
    updateTask,
    updateStatus,
    updateAssignee,
    deleteTask,
};
