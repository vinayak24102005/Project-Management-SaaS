const router = require("express").Router();
const { protect } = require("../middleware/authMiddleware.js");
const AuthWorkspace = require("../middleware/workspaceMiddleware").AuthWorkspace;
const { getDashboard } = require("../controllers/dashboardController");

router.get("/workspace/:workspaceId/dashboard", protect, AuthWorkspace, getDashboard);

module.exports = router;