const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema({
    task: { type: mongoose.Schema.Types.ObjectId, ref: "Task", required: true, index: true },
    workspace: { type: mongoose.Schema.Types.ObjectId, ref: "Workspace", required: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    body: { type: String, required: true, trim: true, maxlength: 2000 },
    editedAt: { type: Date, default: null },
}, { timestamps: true });

const activitySchema = new mongoose.Schema({
    workspace: { type: mongoose.Schema.Types.ObjectId, ref: "Workspace", required: true },
    actor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    action: { type: String, required: true, trim: true, maxlength: 500 },
    resourceType: { type: String, required: true, enum: ["task", "project", "comment", "user"] },
    resource: { type: mongoose.Schema.Types.ObjectId},
    summary: { type: String, trim: true, maxlength: 1000 },
},{ timestamps: true });
activitySchema.index({ workspace: 1, createdAt: -1 });

const notificationSchema = new mongoose.Schema({
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    workspace: { type: mongoose.Schema.Types.ObjectId, ref: "Workspace", required: true },
    type: { 
        type: String, 
        required: true, 
        enum: ["task_assigned","workspace_invite","comment_added","deadline_approaching"] 
    },
    message: { type: String, required: true, trim: true, maxlength: 500 },
    resourceType: { type: String, enum: ["task", "workspace", "project"] },
    resource: { type: mongoose.Schema.Types.ObjectId },
    readAt: { type: Date, default: null },
}, { timestamps: true });
notificationSchema.index({ recipient: 1, readAt: 1, createdAt: -1 });

module.exports = {
    Comment: mongoose.model("Comment", commentSchema),
    Activity: mongoose.model("Activity", activitySchema),
    Notification: mongoose.model("Notification", notificationSchema),
};