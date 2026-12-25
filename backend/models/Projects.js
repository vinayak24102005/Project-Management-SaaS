const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
    workspace: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Workspace',
        required: true,
    },
    name: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100,
    },
    description: {
        type: String,
        trim: true,
        maxlength: 500,
        default: '',
    },
    status: {
        type: String,
        enum: ['planned', 'active', 'on-hold', 'completed'],
        default: 'planned',
    },
    startDate: {
        type: Date,
        default: null,
    },
    dueDate: {  
        type: Date,
        default: null,
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    archivedAt: {
        type: Date,
        default: null,
    }
},{timestamps: true});

projectSchema.index({ workspace: 1, archivedAt: 1 });

const Project = mongoose.model('Project', projectSchema);
module.exports = Project;