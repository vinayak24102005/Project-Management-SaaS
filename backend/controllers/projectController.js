const mongoose = require('mongoose');
const Project = require('../models/Projects');
const Task = require('../models/Tasks');
const { Activity } = require('../models/Collaboration');

const STATUSES = ['planned', 'active', 'on-hold', 'completed'];

function validateDates(startDate, dueDate) {
    if (startDate && isNaN(new Date(startDate))) return "Invalid start date";
    if (dueDate && isNaN(new Date(dueDate))) return "Invalid due date";
    if (startDate && dueDate && new Date(dueDate) < new Date(startDate)) {
        return "Due date cannot be earlier than start date";
    }
    return null;
}

const createProject = async (req, res, next) => {
    try {
        const workspaceId = req.workspace?._id || req.workspaceId;
        if (!workspaceId) {
            return res.status(400).json({ message: 'Workspace context is missing' });
        }

        const { name, description, status, startDate, dueDate } = req.body || {};

        if (!name || typeof name !== 'string' || !name.trim()) {
            return res.status(400).json({ message: 'Project name is required' });
        }

        if (status !== undefined && !STATUSES.includes(status)) {
            return res.status(400).json({ message: 'Invalid project status' });
        }

        const dateError = validateDates(startDate, dueDate);
        if (dateError) {
            return res.status(400).json({ message: dateError });
        }

        const newProject = await Project.create({
            workspace: workspaceId,
            name: name.trim(),
            description: description ? String(description).trim() : '',
            status: status || 'planned',
            startDate: startDate ? new Date(startDate) : null,
            dueDate: dueDate ? new Date(dueDate) : null,
            createdBy: req.user._id,
        });

        await Activity.create({
            workspace: workspaceId,
            actor: req.user._id,
            action: 'project.created',
            resourceType: 'project',
            resource: newProject._id,
            summary: `${req.user.name} created project "${newProject.name}"`,
        }).catch((err) => console.error('Activity failed:', err.message));

        return res.status(201).json(newProject);
    } catch (error) {
        return next(error);
    }
};

const listProjects = async (req, res, next) => {
    try {
        const workspaceId = req.workspace?._id || req.workspaceId;
        if (!workspaceId) {
            return res.status(400).json({ message: 'Workspace context is missing' });
        }

        // Optional filters: ?status=active&search=web
        const { status, search } = req.query;
        const filter = { workspace: workspaceId, archivedAt: null };

        if (status) {
            if (!STATUSES.includes(status)) {
                return res.status(400).json({ message: 'Invalid status filter' });
            }
            filter.status = status;
        }
        if (search) {
            const escaped = String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            filter.name = { $regex: escaped, $options: 'i' };
        }

        const projects = await Project.find(filter).sort({ updatedAt: -1 });

        return res.status(200).json(projects);
    } catch (error) {
        return next(error);
    }
};

const getProject = async (req, res, next) => {
    try {
        const { projectId } = req.params;
        const workspaceId = req.workspace?._id || req.workspaceId;

        if (!workspaceId) {
            return res.status(400).json({ message: 'Workspace context is missing' });
        }
        if (!projectId || !mongoose.isValidObjectId(projectId)) {
            return res.status(400).json({ message: 'Valid project ID is required' });
        }

        const project = await Project.findOne({ _id: projectId, workspace: workspaceId, archivedAt: null });
        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        // Task totals and progress for the project summary
        const counts = await Task.aggregate([
            { $match: { project: project._id, archivedAt: null } },
            { $group: { _id: '$status', count: { $sum: 1 } } },
        ]);
        const taskCounts = { todo: 0, 'in-progress': 0, 'in-review': 0, done: 0 };
        counts.forEach((c) => { taskCounts[c._id] = c.count; });
        const total = Object.values(taskCounts).reduce((a, b) => a + b, 0);
        const progress = total ? Math.round((taskCounts.done / total) * 100) : 0;

        return res.status(200).json({ ...project.toObject(), taskCounts, totalTasks: total, progress });
    } catch (error) {
        return next(error);
    }
};

const updateProject = async (req, res, next) => {
    try {
        const { projectId } = req.params;
        const workspaceId = req.workspace?._id || req.workspaceId;
        const { name, description, status, startDate, dueDate } = req.body || {};

        if (!workspaceId) {
            return res.status(400).json({ message: 'Workspace context is missing' });
        }
        if (!projectId || !mongoose.isValidObjectId(projectId)) {
            return res.status(400).json({ message: 'Valid project ID is required' });
        }

        const existing = await Project.findOne({
            _id: projectId,
            workspace: workspaceId,
            archivedAt: null,
        });
        if (!existing) {
            return res.status(404).json({ message: 'Project not found' });
        }

        const update = {};

        if (name !== undefined) {
            if (typeof name !== 'string' || !name.trim()) {
                return res.status(400).json({ message: 'Project name cannot be empty' });
            }
            update.name = name.trim();
        }

        if (description !== undefined) {
            update.description = description === null ? '' : String(description).trim();
        }

        if (status !== undefined) {
            if (!STATUSES.includes(status)) {
                return res.status(400).json({ message: 'Invalid project status' });
            }
            update.status = status;
        }

        const effectiveStart = startDate !== undefined ? startDate : existing.startDate;
        const effectiveDue = dueDate !== undefined ? dueDate : existing.dueDate;
        const dateError = validateDates(effectiveStart, effectiveDue);
        if (dateError) {
            return res.status(400).json({ message: dateError });
        }

        if (startDate !== undefined) update.startDate = startDate ? new Date(startDate) : null;
        if (dueDate !== undefined) update.dueDate = dueDate ? new Date(dueDate) : null;

        if (Object.keys(update).length === 0) {
            return res.status(400).json({ message: 'No valid fields provided to update' });
        }

        const updated = await Project.findOneAndUpdate(
            { _id: projectId, workspace: workspaceId, archivedAt: null },
            { $set: update },
            { returnDocument: 'after', runValidators: true }
        );

        return res.status(200).json(updated);
    } catch (error) {
        return next(error);
    }
};

const updateProjectStatus = async (req, res, next) => {
    try {
        const { projectId } = req.params;
        const workspaceId = req.workspace?._id || req.workspaceId;
        const { status } = req.body || {};

        if (!workspaceId) {
            return res.status(400).json({ message: 'Workspace context is missing' });
        }
        if (!projectId || !mongoose.isValidObjectId(projectId)) {
            return res.status(400).json({ message: 'Valid project ID is required' });
        }
        if (!status || !STATUSES.includes(status)) {
            return res.status(400).json({ message: 'Invalid project status' });
        }

        const project = await Project.findOneAndUpdate(
            { _id: projectId, workspace: workspaceId, archivedAt: null },
            { $set: { status } },
            { returnDocument: 'after', runValidators: true }
        );
        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        return res.status(200).json({ message: 'Project status updated successfully', project });
    } catch (error) {
        return next(error);
    }
};

const archiveProject = async (req, res, next) => {
    try {
        const { projectId } = req.params;
        const workspaceId = req.workspace?._id || req.workspaceId;

        if (!workspaceId) {
            return res.status(400).json({ message: 'Workspace context is missing' });
        }
        if (!projectId || !mongoose.isValidObjectId(projectId)) {
            return res.status(400).json({ message: 'Valid project ID is required' });
        }

        const project = await Project.findOneAndUpdate(
            { _id: projectId, workspace: workspaceId, archivedAt: null },
            { $set: { archivedAt: new Date() } },
            { returnDocument: 'after' }
        );
        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        return res.status(200).json({ message: 'Project archived successfully', project });
    } catch (error) {
        return next(error);
    }
};

module.exports = {
    createProject,
    listProjects,
    getProject,
    updateProject,
    updateProjectStatus,
    archiveProject
};