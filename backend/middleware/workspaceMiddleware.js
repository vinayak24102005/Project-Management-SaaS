const mongoose = require('mongoose');
const Membership = require('../models/Membership');

const AuthWorkspace = async (req, res, next) => {
    try {
        if (!req.user?._id) {
            return res.status(401).json({ message: 'Not authorized' });
        }
        const workspaceId = req.params?.workspaceId || req.body?.workspaceId || req.query?.workspaceId;
        if (!workspaceId) {
            return res.status(400).json({ message: 'Workspace ID is required' });
        }
        if (!mongoose.isValidObjectId(workspaceId)) {
            return res.status(400).json({ message: 'Invalid workspace ID' });
        }

        const membership = await Membership.findOne({
            workspace: workspaceId,
            user: req.user._id,
            status: 'active',
        }).populate('workspace');

        if (!membership || !membership.workspace || membership.workspace.archivedAt) {
            return res.status(404).json({ message: 'Workspace not found' });
        }

        req.membership = membership;
        req.workspace = membership.workspace;
        req.workspaceId = membership.workspace._id;
        req.membershipId = membership._id;

        return next();
    } catch (error) {
        return next(error); // forwards to your centralized errorHandler
    }
};

const protectWorkspace = (...allowedRoles) => {
    const allowed = allowedRoles.flat();
    return (req, res, next) => {
        if (!req.membership) {
            return res.status(403).json({ message: 'User is not a member of this workspace' });
        }
        if (allowed.length > 0 && !allowed.includes(req.membership.role)) {

            return res.status(403).json({ message: 'Insufficient workspace permissions' });
        }
        return next();
    };
};

module.exports = { AuthWorkspace, protectWorkspace };