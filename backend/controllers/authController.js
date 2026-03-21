const User = require("../models/User");
const jwt = require("jsonwebtoken");

const generateOTP = () =>
  Math.floor(100000 + Math.random() * 900000).toString();

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

// Send email using Brevo HTTP API (not SMTP)
const sendEmail = async (to, name, otp) => {
  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "Accept": "application/json",
      "Content-Type": "application/json",
      "api-key": process.env.BREVO_API_KEY,
    },
    body: JSON.stringify({
      sender: {
        name: "AI Career Guide",
        email: process.env.EMAIL_USER,
      },
      to: [{ email: to, name: name }],
      subject: "Verify your email — AI Career Guidance",
      htmlContent: `
        <div style="font-family:sans-serif;max-width:480px;margin:auto;padding:32px;background:#0f0f1a;color:#fff;border-radius:16px;">
          <h2 style="color:#6366f1;">Welcome, ${name}! 👋</h2>
          <p>Your verification code is:</p>
          <div style="font-size:40px;font-weight:bold;letter-spacing:8px;color:#6366f1;padding:16px 0;">${otp}</div>
          <p style="color:#aaa;">This code expires in <strong>10 minutes</strong>.</p>
          <p style="color:#555;font-size:12px;">If you did not request this, ignore this email.</p>
        </div>`,
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    console.error("Brevo API error:", data);
    throw new Error(data.message || "Email sending failed");
  }
  return data;
};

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
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    let user;
    if (exists) {
      exists.name = name;
      exists.password = password;
      exists.otp = { code: otp, expiresAt };
      user = await exists.save();
    } else {
      user = await User.create({
        name, email, password,
        otp: { code: otp, expiresAt },
      });
    }

    await sendEmail(email, name, otp);

    res.status(201).json({ message: "OTP sent to your email. Please verify." });
  } catch (err) {
    console.error("Register error:", err.message);
    res.status(500).json({ message: "Server error: " + err.message });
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