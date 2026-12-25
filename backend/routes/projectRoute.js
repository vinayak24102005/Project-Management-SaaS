const {
    createProject,
    listProjects,
    getProject,
    updateProject,
    updateProjectStatus,
    archiveProject
} = require('../controllers/projectController');


const { AuthWorkspace , protectWorkspace} = require('../middleware/workspaceMiddleware');
const { protect } = require('../middleware/authMiddleware');

const router = require('express').Router();

router.post('/createProject/:workspaceId',
    protect,
    AuthWorkspace,
    protectWorkspace('admin', 'owner'),
    createProject
);
router.get('/listProjects/:workspaceId',
    protect,
    AuthWorkspace, // any active workspace member can view projects
    listProjects
);
router.get('/getProject/:workspaceId/:projectId',
    protect,
    AuthWorkspace, // any active workspace member can view a project
    getProject
);
router.put('/updateProject/:workspaceId/:projectId',
    protect,
    AuthWorkspace,
    protectWorkspace('admin', 'owner'),
    updateProject
);
router.put('/updateProjectStatus/:workspaceId/:projectId',
    protect,
    AuthWorkspace,
    protectWorkspace('admin', 'owner'),
    updateProjectStatus
);
router.put('/archiveProject/:workspaceId/:projectId',
    protect,
    AuthWorkspace,
    protectWorkspace('admin', 'owner'),
    archiveProject
);

module.exports = router;