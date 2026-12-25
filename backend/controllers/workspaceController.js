const Workspace = require("../models/Workspace.js");
const Membership = require("../models/Membership.js");
const User = require("../models/User.js");
const Task = require("../models/Tasks.js");
const { Activity, Notification } = require("../models/Collaboration.js");
const mongoose = require("mongoose");

const ROLES = {
    ADMIN: "admin",
    OWNER: "owner",
    MEMBER: "member",
};

// Logging/notifications must never break the main request
const logActivity = (data) =>
    Activity.create(data).catch((err) => console.error("Activity failed:", err.message));
const notify = (data) =>
    Notification.create(data).catch((err) => console.error("Notification failed:", err.message));

const createWorkspace = async (req, res, next) => {
    try {
        if (!req.user || !req.user._id) {
            return res.status(401).json({ message: "Not authorized" });
        }

        const { name, description } = req.body;

        if (!name || typeof name !== "string" || name.trim() === "") {
            return res.status(400).json({ message: "Workspace name is required" });
        }

        const workspace = await Workspace.create({
            name: name.trim(),
            description: description ? String(description).trim() : "",
            owner: req.user._id,
        });

        const membership = await Membership.create({
            workspace: workspace._id,
            user: req.user._id,
            role: ROLES.OWNER,
            status: "active",
        });

        return res.status(201).json({ workspace, membership });
    } catch (error) {
        return next(error);
    }
};

const listWorkspaces = async (req, res, next) => {
    try {
        const userId = req.user?._id;
        const memberships = await Membership.find({ user: userId, status: "active" }).populate("workspace");

        const workspaces = memberships
            .filter((m) => m.workspace && !m.workspace.archivedAt)
            .map((m) => ({
                ...(m.workspace.toObject ? m.workspace.toObject() : m.workspace),
                role: m.role,
            }));

        return res.status(200).json(workspaces);
    } catch (error) {
        return next(error);
    }
};

const getWorkspace = async (req, res, next) => {
    try {
        const workspaceObj = req.workspace.toObject ? req.workspace.toObject() : req.workspace;
        return res.status(200).json({
            ...workspaceObj,
            role: req.membership?.role,
        });
    } catch (error) {
        return next(error);
    }
};

const updateWorkspace = async (req, res, next) => {
    try {
        const { name, description } = req.body;

        if (!name || typeof name !== "string" || name.trim() === "") {
            return res.status(400).json({ message: "Workspace name is required" });
        }

        const update = { name: name.trim() };

        if (description !== undefined) {
            update.description = description === null ? "" : String(description).trim();
        }

        const updatedWorkspace = await Workspace.findOneAndUpdate(
            { _id: req.workspace._id, archivedAt: null },
            update,
            { returnDocument: "after", runValidators: true }
        );

        if (!updatedWorkspace) {
            return res.status(404).json({ message: "Workspace not found." });
        }

        return res.status(200).json(updatedWorkspace);
    } catch (error) {
        return next(error);
    }
};

const deleteWorkspace = async (req, res, next) => {
    try {
        const workspaceId =
            req.workspace?._id ||
            req.params?.workspaceId ||
            req.body?.workspaceId ||
            req.query?.workspaceId;

        if (!workspaceId || !mongoose.isValidObjectId(workspaceId)) {
            return res.status(400).json({ message: "Invalid workspace ID" });
        }

        const workspace = req.workspace || (await Workspace.findById(workspaceId));
        if (!workspace || workspace.archivedAt) {
            return res.status(404).json({ message: "Workspace not found" });
        }

        workspace.archivedAt = new Date();
        await workspace.save();

        return res.status(200).json({ message: "Workspace archived successfully" });
    } catch (error) {
        return next(error);
    }
};

const listWorkspaceMembers = async (req, res, next) => {
    try {
        const members = await Membership.find({ workspace: req.workspaceId, status: "active" })
            .populate("user", "name email role");

        return res.status(200).json({ members });
    } catch (error) {
        return next(error);
    }
};

const addWorkspaceMember = async (req, res, next) => {
    try {
        const { email, role } = req.body || {};

        if (!email || !role) {
            return res.status(400).json({ message: "Email and role are required" });
        }

        if (![ROLES.ADMIN, ROLES.MEMBER].includes(role)) {
            return res.status(400).json({ message: "Invalid role" });
        }

        if (role === ROLES.ADMIN && req.membership?.role !== ROLES.OWNER) {
            return res.status(403).json({ message: "Only owners can add other admins" });
        }

        const user = await User.findOne({ email: String(email).trim().toLowerCase() });
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const existingMembership = await Membership.findOne({
            workspace: req.workspaceId,
            user: user._id,
        });
        if (existingMembership) {
            return res.status(409).json({ message: "User is already a member of this workspace" });
        }

        const membership = await Membership.create({
            workspace: req.workspaceId,
            user: user._id,
            role,
            status: "active",
            invitedBy: req.user._id,
        });

        await notify({
            recipient: user._id,
            workspace: req.workspaceId,
            type: "workspace_invite",
            message: `${req.user.name} added you to "${req.workspace.name}"`,
            resourceType: "workspace",
            resource: req.workspaceId,
        });
        await logActivity({
            workspace: req.workspaceId,
            actor: req.user._id,
            action: "member.added",
            resourceType: "user",
            resource: user._id,
            summary: `${req.user.name} added ${user.name} as ${role}`,
        });

        return res.status(201).json({ message: "Member added successfully", membership });
    } catch (error) {
        return next(error);
    }
};

const changeMemberRole = async (req, res, next) => {
    try {
        const { workspaceId, membershipId } = req.params;
        const { role } = req.body || {};

        if (!mongoose.isValidObjectId(workspaceId) || !mongoose.isValidObjectId(membershipId)) {
            return res.status(400).json({ message: "Invalid workspace or membership ID" });
        }

        if (!role || ![ROLES.ADMIN, ROLES.MEMBER].includes(role)) {
            return res.status(400).json({ message: "Invalid role" });
        }
        if (req.membership?.role !== ROLES.OWNER) {
            return res.status(403).json({ message: "Only owners can change member roles" });
        }

        const membership = await Membership.findOne({
            _id: membershipId,
            workspace: workspaceId,
        });

        if (!membership) {
            return res.status(404).json({ message: "Membership not found" });
        }

        if (membership.role === ROLES.OWNER) {
            return res.status(400).json({ message: "Owner role cannot be changed here" });
        }

        membership.role = role;
        const updatedMembership = await membership.save();

        await logActivity({
            workspace: workspaceId,
            actor: req.user._id,
            action: "member.role_changed",
            resourceType: "user",
            resource: membership.user,
            summary: `${req.user.name} changed a member's role to ${role}`,
        });

        return res.status(200).json({
            message: "Member role updated successfully",
            membership: updatedMembership,
        });
    } catch (error) {
        return next(error);
    }
};

const removeWorkspaceMember = async (req, res, next) => {
    try {
        const { workspaceId, membershipId } = req.params;
        if (!mongoose.isValidObjectId(workspaceId) || !mongoose.isValidObjectId(membershipId)) {
            return res.status(400).json({ message: "Invalid workspace or membership ID" });
        }
        const membership = await Membership.findOne({
            _id: membershipId,
            workspace: workspaceId,
        });

        if (!membership) {
            return res.status(404).json({ message: "Membership not found" });
        }

        if (membership.role === ROLES.OWNER) {
            return res.status(400).json({ message: "Owner cannot be removed from the workspace" });
        }

        if (req.membership?.role !== ROLES.OWNER && req.membership?.role !== ROLES.ADMIN) {
            return res.status(403).json({ message: "Only owners or admins can remove members" });
        }
        // Admins can only remove regular members; only the owner can remove an admin
        if (req.membership.role === ROLES.ADMIN && membership.role !== ROLES.MEMBER) {
            return res.status(403).json({ message: "Admins can only remove regular members" });
        }

        await Membership.deleteOne({ _id: membershipId });

        // Access stops immediately (membership is gone); also free up their open tasks
        await Task.updateMany(
            { workspace: workspaceId, assignee: membership.user, archivedAt: null },
            { $set: { assignee: null } }
        );
        await logActivity({
            workspace: workspaceId,
            actor: req.user._id,
            action: "member.removed",
            resourceType: "user",
            resource: membership.user,
            summary: `${req.user.name} removed a member from the workspace`,
        });

        return res.status(200).json({ message: "Member removed successfully" });

    } catch (error) {
        return next(error);
    }
};

module.exports = {
    createWorkspace,
    listWorkspaces,
    getWorkspace,
    updateWorkspace,
    deleteWorkspace,
    listWorkspaceMembers,
    addWorkspaceMember,
    changeMemberRole,
    removeWorkspaceMember,
};