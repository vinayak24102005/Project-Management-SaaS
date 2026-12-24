const mongoose = require('mongoose');
const Project = require('../models/Projects');
const Membership = require('../models/Membership');

const AuthProject = async (req, res, next) => {
    try {
        const projectId = req.params?.projectId || req.body?.projectId || req.query?.projectId;
        
        if (!projectId) {
            return res.status(400).json({ message: 'Project ID is required' });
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
            return res.status(403).json({ message: 'User is not a member of the workspace associated with this project' });
        }

        req.project = project;
        req.project_id = projectId;
        req.membership = membership;

        return next();

    }catch (error) {
        return next(error); // forwards to your centralized errorHandler
    }
}

module.exports =  AuthProject ;