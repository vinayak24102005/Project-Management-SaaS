const router = require("express").Router();
const { createTask, listTasks ,getTask,updateTask, deleteTask} = require("../controllers/taskController");
const { protect } = require("../middleware/authMiddleware");
const  AuthProject  = require("../middleware/projectMiddleware");
const taskAccess = require("../middleware/taksAccess");

router.post("/:projectId/create", protect, AuthProject, createTask);
router.get("/:projectId/list", protect, AuthProject, listTasks);
router.get("/:projectId/:taskId", protect, AuthProject,taskAccess, getTask);
router.patch("/:projectId/:taskId", protect, AuthProject, taskAccess, updateTask);
router.delete("/:projectId/:taskId", protect, AuthProject, taskAccess, deleteTask);

module.exports = router;