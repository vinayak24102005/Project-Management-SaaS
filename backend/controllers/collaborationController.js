const mongoose = require("mongoose");
const { Comment, Activity, Notification } = require("../models/Collaboration");

const MAX_COMMENT_LENGTH = 2000;

const getPaging = (query = {}) => ({
    page: Math.max(1, parseInt(query.page, 10) || 1),
    limit: Math.min(Math.max(1, parseInt(query.limit, 10) || 10), 100),
});

const getWorkspaceId = (req) =>
    req.workspace?._id ||
    req.project?.workspace ||
    req.project?.workspaceId ||
    req.task?.workspace ||
    req.task?.workspaceId ||
    null;

const getActorName = (user) => user?.name || user?.email || "Someone";

const normalizeBody = (rawBody) => {
    if (typeof rawBody !== "string") {
        return { error: "Comment cannot be empty" };
    }
    const body = rawBody.trim();
    if (!body) {
        return { error: "Comment cannot be empty" };
    }
    if (body.length > MAX_COMMENT_LENGTH) {
        return { error: `Comment is too long (max ${MAX_COMMENT_LENGTH})` };
    }
    return { body };
};

const addComment = async (req, res, next) => {
    try {
        if (!req.user?._id) {
            return res.status(401).json({ message: "Not authorized" });
        }

        const { body, error } = normalizeBody(req.body?.body);
        if (error) {
            return res.status(400).json({ message: error });
        }

        const workspaceId = getWorkspaceId(req);
        if (!workspaceId) {
            return res.status(400).json({ message: "Workspace context missing" });
        }

        const comment = await Comment.create({
            task: req.task._id,
            workspace: workspaceId,
            author: req.user._id,
            body,
        });

        const actorName = getActorName(req.user);
        const taskTitle = req.task.title || "a task";

        await Activity.create({
            workspace: workspaceId,
            actor: req.user._id,
            action: "comment.added",
            resourceType: "comment",
            resource: comment._id,
            summary: `${actorName} commented on "${taskTitle}"`,
        }).catch((err) => console.error("Activity failed:", err.message));

        const recipients = new Set();
        if (req.task.createdBy) recipients.add(String(req.task.createdBy));
        if (req.task.assignee) recipients.add(String(req.task.assignee));
        recipients.delete(String(req.user._id));

        if (recipients.size > 0) {
            await Promise.allSettled(
                Array.from(recipients).map((recipient) =>
                    Notification.create({
                        recipient,
                        workspace: workspaceId,
                        type: "comment_added",
                        message: `${actorName} commented on "${taskTitle}"`,
                        resourceType: "task",
                        resource: req.task._id,
                    })
                )
            ).catch((err) => console.error("Notification failed:", err.message));
        }

        await comment.populate("author", "name email");
        return res.status(201).json({ comment });
    } catch (err) {
        return next(err);
    }
};

const listComments = async (req, res, next) => {
    try {
        const comments = await Comment.find({ task: req.task._id })
            .sort({ createdAt: 1 })
            .populate("author", "name email");

        return res.status(200).json({ comments });
    } catch (err) {
        return next(err);
    }
};

const editComment = async (req, res, next) => {
    try {
        if (String(req.comment.author) !== String(req.user._id)) {
            return res.status(403).json({ message: "You can only edit your own comments" });
        }

        const { body, error } = normalizeBody(req.body?.body);
        if (error) {
            return res.status(400).json({ message: error });
        }

        req.comment.body = body;
        req.comment.editedAt = new Date();
        await req.comment.save();
        await req.comment.populate("author", "name email");

        return res.status(200).json({ comment: req.comment });
    } catch (err) {
        return next(err);
    }
};

const deleteComment = async (req, res, next) => {
    try {
        const isAuthor = String(req.comment.author) === String(req.user._id);
        const isMod = ["owner", "admin"].includes(req.membership?.role);

        if (!isAuthor && !isMod) {
            return res.status(403).json({ message: "You cannot delete this comment" });
        }

        await req.comment.deleteOne();
        return res.status(200).json({ message: "Comment deleted" });
    } catch (err) {
        return next(err);
    }
};

const listActivities = async (req, res, next) => {
    try {
        const workspaceId = getWorkspaceId(req);
        if (!workspaceId) {
            return res.status(400).json({ message: "Workspace context missing" });
        }

        const { page, limit } = getPaging(req.query);
        const filter = { workspace: workspaceId };

        const [activities, total] = await Promise.all([
            Activity.find(filter)
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .populate("actor", "name email"),
            Activity.countDocuments(filter),
        ]);

        return res.status(200).json({
            activities,
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        });
    } catch (err) {
        return next(err);
    }
};

const listNotifications = async (req, res, next) => {
    try {
        if (!req.user?._id) {
            return res.status(401).json({ message: "Not authorized" });
        }

        const { page, limit } = getPaging(req.query);
        const filter = { recipient: req.user._id };
        if (req.query.unread === "true") {
            filter.readAt = null;
        }
        if (req.query.workspaceId) {
            if (!mongoose.isValidObjectId(req.query.workspaceId)) {
                return res.status(400).json({ message: "Invalid workspace ID" });
            }
            filter.workspace = req.query.workspaceId;
        }

        const [notifications, total, unreadCount] = await Promise.all([
            Notification.find(filter)
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit),
            Notification.countDocuments(filter),
            Notification.countDocuments({ recipient: req.user._id, readAt: null }),
        ]);

        return res.status(200).json({
            notifications,
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
            unreadCount,
        });
    } catch (err) {
        return next(err);
    }
};

const markRead = async (req, res, next) => {
    try {
        if (!req.user?._id) {
            return res.status(401).json({ message: "Not authorized" });
        }

        const notificationId = req.params.id || req.params.notificationId;
        if (!notificationId || !mongoose.isValidObjectId(notificationId)) {
            return res.status(404).json({ message: "Notification not found" });
        }

        const notification = await Notification.findOneAndUpdate(
            { _id: notificationId, recipient: req.user._id },
            { readAt: new Date() },
            { returnDocument: "after" }
        );

        if (!notification) {
            return res.status(404).json({ message: "Notification not found" });
        }

        return res.status(200).json({ notification });
    } catch (err) {
        return next(err);
    }
};

const markAllRead = async (req, res, next) => {
    try {
        if (!req.user?._id) {
            return res.status(401).json({ message: "Not authorized" });
        }

        const result = await Notification.updateMany(
            { recipient: req.user._id, readAt: null },
            { readAt: new Date() }
        );

        return res.status(200).json({ updated: result.modifiedCount });
    } catch (err) {
        return next(err);
    }
};

module.exports = {
    addComment,
    listComments,
    editComment,
    deleteComment,
    listActivities,
    listNotifications,
    markRead,
    markAllRead,
};