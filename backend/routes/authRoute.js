const {login, register, logout, me, updateMe, refreshAccessToken} = require("../controllers/authController");
const router = require("express").Router();
const {protect} = require("../middleware/authMiddleware");

router.post("/login", login);
router.post("/register", register);

router.post("/logout", protect,logout);

router.post("/refresh-token", refreshAccessToken);

router.get("/me",protect ,me);

router.put("/updateme", protect, updateMe);

module.exports = router;