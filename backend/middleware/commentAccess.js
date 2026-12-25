const mongoose = require("mongoose");
const { Comment } = require("../models/Collaboration");
const Membership = require("../models/Membership");

module.exports = async (req, res, next) => {
  try {
    const { commentId } = req.params;
    if (!mongoose.isValidObjectId(commentId)) {
      return res.status(404).json({ message: "Comment not found" });
    }

    const comment = await Comment.findById(commentId);
    if (!comment) return res.status(404).json({ message: "Comment not found" });

    const membership = await Membership.findOne({
      workspace: comment.workspace,
      user: req.user._id, // change to req.user.id if needed
      status: "active",
    });
    if (!membership) return res.status(404).json({ message: "Comment not found" });

    req.comment = comment;
    req.membership = membership;
    next();
  } catch (err) {
    next(err);
  }
};