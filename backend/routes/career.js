const express = require("express");
const router = express.Router();
const { generatePlan, getMyPlans, getPlanById } = require("../controllers/careerController");
const { protect } = require("../middleware/auth");

router.post("/generate", protect, generatePlan);
router.get("/my-plans", protect, getMyPlans);
router.get("/my-plans/:planId", protect, getPlanById);

module.exports = router;
