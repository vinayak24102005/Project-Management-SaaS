const router = require("express").Router();
const { createTask, listTasks } = require("../controllers/taskController");
const { protect } = require("../middleware/authMiddleware");
const  AuthProject  = require("../middleware/projectMiddleware");

router.post("/:projectId/create", protect, AuthProject, createTask);
router.get("/:projectId/list", protect, AuthProject, listTasks);

module.exports = router;