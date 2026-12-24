const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
    {
        projectId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Project',
            required: true,
        },
        workspaceId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Workspace',
            required: true,
        },
        title: {
            type: String,
            required: true,
        },
        description: {
            type: String,
        },
        status: {
            type: String,
            enum: ['todo', 'in-progress', 'in-review','done'],
            default: 'todo',
        },
        priority: {
            type: String,
            enum: ['low', 'medium', 'high'],
            default: 'medium',
        },
        assignee: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        dueDate: {
            type: Date,
        },
        completedAt: {
            type: Date,
        },
        archivedAt: {
            type: Boolean,
            default: false,
        },
    },
    {timestamps: true}
);

taskSchema.index({ projectId:1 , status: 1 });
taskSchema.index({ workspaceId:1 , assignee: 1 });

module.exports = mongoose.model('Task', taskSchema);