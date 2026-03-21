require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const authRoutes = require("./routes/auth");
const careerRoutes = require("./routes/career");

const app = express();

// ── Middleware ─────────────────────────────────────────────────────────────
app.use(cors({
  origin: [
    "http://localhost:3000",
    "https://ai-career-guidance-olive.vercel.app",
    process.env.FRONTEND_URL
  ],
  credentials: true,
}));
app.use(express.json({ limit: "10mb" }));

// ── Routes ─────────────────────────────────────────────────────────────────
app.get("/", (req, res) => res.json({ message: "AI Career Guidance API 🎓" }));
app.use("/api/auth", authRoutes);
app.use("/api/career", careerRoutes);

// ── 404 Handler ────────────────────────────────────────────────────────────
app.use((req, res) => res.status(404).json({ message: "Route not found." }));

// ── Global Error Handler ───────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: "Something went wrong.", error: err.message });
});

// ── Database + Start ───────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB connected");
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error("❌ MongoDB connection failed:", err.message);
    process.exit(1);
  });
