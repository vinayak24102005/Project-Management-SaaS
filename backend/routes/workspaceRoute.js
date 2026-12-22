const router = require("express").Router();
const { 
    createWorkspace, 
    listWorkspaces ,
    getWorkspace, 
    updateWorkspace,
    deleteWorkspace,
    listWorkspaceMembers,
    addWorkspaceMember,
    changeMemberRole,
    removeWorkspaceMember
} = require("../controllers/workspaceController.js");

const { protect } = require("../middleware/authMiddleware.js");
const { AuthWorkspace, protectWorkspace} = require("../middleware/workspaceMiddleware.js")

router.post("/createworkspace", protect, createWorkspace);
router.get("/listworkspace", protect, listWorkspaces);
router.get("/getworkspace/:workspaceId", protect,AuthWorkspace, getWorkspace);
router.put("/updateworkspace/:workspaceId", protect,AuthWorkspace,protectWorkspace("owner","admin"), updateWorkspace);
router.delete("/deleteworkspace/:workspaceId", protect,AuthWorkspace,protectWorkspace("owner","admin"), deleteWorkspace);
router.get("/listmembers/:workspaceId", protect,AuthWorkspace,protectWorkspace("owner","admin"), listWorkspaceMembers);
router.post("/addmember/:workspaceId", protect,AuthWorkspace,protectWorkspace("owner","admin"), addWorkspaceMember);
router.put("/changememberrole/:workspaceId/:membershipId", protect,AuthWorkspace,protectWorkspace("owner","admin"), changeMemberRole);
router.delete("/removemember/:workspaceId/:membershipId", protect,AuthWorkspace,protectWorkspace("owner","admin"), removeWorkspaceMember);

module.exports = router;