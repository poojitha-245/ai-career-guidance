const User = require("../models/User");
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");

// ── Email transporter using Brevo SMTP ─────────────────────────────────────
const transporter = nodemailer.createTransport({
  host: "smtp-relay.brevo.com",
  port: 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.BREVO_SMTP_KEY,
  },
});

const generateOTP = () =>
  Math.floor(100000 + Math.random() * 900000).toString();

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

// ── REGISTER ──────────────────────────────────────────────────────────────
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password)
      return res.status(400).json({ message: "All fields are required." });

    const exists = await User.findOne({ email });
    if (exists && exists.isVerified)
      return res.status(409).json({ message: "Email already registered." });

    const otp = generateOTP();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 min

    let user;
    if (exists) {
      exists.name = name;
      exists.password = password;
      exists.otp = { code: otp, expiresAt };
      user = await exists.save();
    } else {
      user = await User.create({
        name,
        email,
        password,
        otp: { code: otp, expiresAt },
      });
    }

    // Send OTP email via Brevo
    await transporter.sendMail({
      from: '"AI Career Guide 🎓" <' + process.env.EMAIL_USER + '>',
      to: email,
      subject: "Verify your email — AI Career Guidance",
      html: `
        <div style="font-family:sans-serif;max-width:480px;margin:auto;padding:32px;background:#0f0f1a;color:#fff;border-radius:16px;">
          <h2 style="color:#6366f1;">Welcome, ${name}! 👋</h2>
          <p>Your verification code is:</p>
          <div style="font-size:40px;font-weight:bold;letter-spacing:8px;color:#6366f1;padding:16px 0;">${otp}</div>
          <p style="color:#aaa;">This code expires in <strong>10 minutes</strong>.</p>
          <p style="color:#555;font-size:12px;">If you did not request this, ignore this email.</p>
        </div>`,
    });

    res.status(201).json({ message: "OTP sent to your email. Please verify." });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ message: "Server error.", error: err.message });
  }
};

// ── VERIFY OTP ─────────────────────────────────────────────────────────────
exports.verifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;
    const user = await User.findOne({ email });

    if (!user) return res.status(404).json({ message: "User not found." });
    if (!user.otp?.code || user.otp.code !== otp)
      return res.status(400).json({ message: "Invalid OTP." });
    if (new Date() > user.otp.expiresAt)
      return res.status(400).json({ message: "OTP expired. Please register again." });

    user.isVerified = true;
    user.otp = undefined;
    await user.save();

    const token = signToken(user._id);
    res.json({
      message: "Email verified! Welcome aboard.",
      token,
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (err) {
    res.status(500).json({ message: "Server error.", error: err.message });
  }
};

// ── LOGIN ──────────────────────────────────────────────────────────────────
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: "Email and password required." });

    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await user.comparePassword(password)))
      return res.status(401).json({ message: "Invalid email or password." });

    if (!user.isVerified)
      return res.status(403).json({ message: "Please verify your email first." });

    user.lastLogin = new Date();
    await user.save();

    const token = signToken(user._id);
    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (err) {
    res.status(500).json({ message: "Server error.", error: err.message });
  }
};

// ── GET PROFILE ────────────────────────────────────────────────────────────
exports.getProfile = async (req, res) => {
  const user = await User.findById(req.user._id);
  res.json({ user });
};