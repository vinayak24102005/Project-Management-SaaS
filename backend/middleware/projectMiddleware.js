const mongoose = require('mongoose');
const Project = require('../models/Projects');
const Membership = require('../models/Membership');

// Loads the project from :projectId and checks the caller is an active member of
// the project's REAL workspace. Non-members get 404 so IDs can't be probed.
const AuthProject = async (req, res, next) => {
    try {
        const projectId = req.params?.projectId || req.body?.projectId || req.query?.projectId;

        if (!projectId) {
            return res.status(400).json({ message: 'Project ID is required' });
        }
        if (!mongoose.isValidObjectId(projectId)) {
            return res.status(404).json({ message: 'Project not found' });
        }

        const project = await Project.findById(projectId);
        if (!project || project.archivedAt) {
            return res.status(404).json({ message: 'Project not found' });
        }

        const membership = await Membership.findOne({
            workspace: project.workspace,
            user: req.user._id,
            status: 'active',
        });
        if (!membership) {
            return res.status(404).json({ message: 'Project not found' });
        }

        req.project = project;
        req.project_id = projectId;
        req.membership = membership;

        return next();
    } catch (error) {
        return next(error);
    }
};

module.exports = AuthProject;
