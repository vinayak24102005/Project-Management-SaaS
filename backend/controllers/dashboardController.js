const Project = require("../models/Projects");
const Task = require("../models/Tasks");
const { Activity } = require("../models/Collaboration");

const STATUSES = ["todo", "in-progress", "in-review", "done"];

exports.getDashboard = async (req, res, next) => {
  try {
    const workspaceId = req.workspace._id;

    // Start of today in UTC: tasks due before this and not done are overdue
    const now = new Date();
    const startOfToday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));

    // Archived projects are excluded, and so are their tasks
    const projects = await Project.find({ workspace: workspaceId, archivedAt: null })
      .select("name status dueDate updatedAt")
      .lean();
    const projectIds = projects.map((p) => p._id);

    // Base filter for every task query: this workspace, not archived, in a live project
    const taskBase = { workspace: workspaceId, archivedAt: null, project: { $in: projectIds } };

    const [statusAgg, perProjectAgg, overdueTasks, overdueCount, myTasks, myTaskCount, recentTasks, recentActivity] =
      await Promise.all([
        // Tasks grouped by status
        Task.aggregate([
          { $match: taskBase },
          { $group: { _id: "$status", count: { $sum: 1 } } },
        ]),

        // Per-project counts for progress bars
        Task.aggregate([
          { $match: taskBase },
          {
            $group: {
              _id: "$project",
              total: { $sum: 1 },
              done: { $sum: { $cond: [{ $eq: ["$status", "done"] }, 1, 0] } },
            },
          },
        ]),

        // Overdue tasks (most overdue first)
        Task.find({ ...taskBase, status: { $ne: "done" }, dueDate: { $lt: startOfToday } })
          .sort({ dueDate: 1 })
          .limit(10)
          .populate("assignee", "name")
          .populate("project", "name")
          .lean(),
        Task.countDocuments({ ...taskBase, status: { $ne: "done" }, dueDate: { $lt: startOfToday } }),

        // Tasks assigned to the current user (not done)
        Task.find({ ...taskBase, assignee: req.user._id, status: { $ne: "done" } })
          .sort({ dueDate: 1 })
          .limit(10)
          .populate("project", "name")
          .lean(),
        Task.countDocuments({ ...taskBase, assignee: req.user._id, status: { $ne: "done" } }),

        // Recently updated tasks
        Task.find(taskBase)
          .sort({ updatedAt: -1 })
          .limit(5)
          .select("title status priority updatedAt project")
          .populate("project", "name")
          .lean(),

        // Recent activity feed
        Activity.find({ workspace: workspaceId })
          .sort({ createdAt: -1 })
          .limit(10)
          .populate("actor", "name")
          .lean(),
      ]);

    // Status distribution, with zeros filled in
    const tasksByStatus = Object.fromEntries(STATUSES.map((s) => [s, 0]));
    statusAgg.forEach((s) => (tasksByStatus[s._id] = s.count));
    const totalTasks = STATUSES.reduce((sum, s) => sum + tasksByStatus[s], 0);

    // Overall completion %: done / total non-archived tasks, 0 if no tasks
    const completionPercentage = totalTasks ? Math.round((tasksByStatus.done / totalTasks) * 100) : 0;

    // Per-project progress
    const progressMap = new Map(perProjectAgg.map((p) => [String(p._id), p]));
    const projectOverview = projects
      .map((p) => {
        const stats = progressMap.get(String(p._id)) || { total: 0, done: 0 };
        return {
          _id: p._id,
          name: p.name,
          status: p.status,
          dueDate: p.dueDate,
          updatedAt: p.updatedAt,
          totalTasks: stats.total,
          doneTasks: stats.done,
          progress: stats.total ? Math.round((stats.done / stats.total) * 100) : 0,
        };
      })
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

    res.json({
      summary: {
        totalProjects: projects.length,
        activeProjects: projects.filter((p) => p.status === "active").length,
        totalTasks,
        overdueTasks: overdueCount,
        myOpenTasks: myTaskCount,
        completionPercentage,
      },
      tasksByStatus,
      overdueTasks,
      myTasks,
      recentProjects: projectOverview.slice(0, 5),
      projectProgress: projectOverview,
      recentTasks,
      recentActivity,
    });
  } catch (err) {
    next(err);
  }
};