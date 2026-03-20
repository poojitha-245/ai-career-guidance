const express = require("express");
const router = express.Router();
const { register, verifyOTP, login, getProfile } = require("../controllers/authController");
const { protect } = require("../middleware/auth");

router.post("/register", register);
router.post("/verify-otp", verifyOTP);
router.post("/login", login);
router.get("/profile", protect, getProfile);

module.exports = router;
