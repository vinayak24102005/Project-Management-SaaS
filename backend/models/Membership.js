const mongoose = require('mongoose');

const membershipSchema = new mongoose.Schema({
    workspace: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Workspace',
        required: true,
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    role: {
        type: String,
        enum: ['admin', 'member','owner'],
        default: 'member',
    },
    status: {
        type: String,
        enum: ['active', 'inactive'],
        default: 'active',
    },
    joinedAt: {
        type: Date,
        default: Date.now,
    },
    invitedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null,
    },
},
{timestamps: true}
);

membershipSchema.index({ workspace: 1, user: 1 }, { unique: true });

const Membership = mongoose.model('Membership', membershipSchema);
module.exports = Membership;