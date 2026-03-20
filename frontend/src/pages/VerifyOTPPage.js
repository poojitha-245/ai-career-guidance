import React, { useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../utils/api";
import { useAuth } from "../context/AuthContext";

export default function VerifyOTPPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  const email = state?.email || "";
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const refs = useRef([]);

  const handleChange = (i, val) => {
    if (!/^\d?$/.test(val)) return;
    const updated = [...otp];
    updated[i] = val;
    setOtp(updated);
    if (val && i < 5) refs.current[i + 1]?.focus();
  };

  const handleKeyDown = (i, e) => {
    if (e.key === "Backspace" && !otp[i] && i > 0) refs.current[i - 1]?.focus();
  };

  const submit = async (e) => {
    e.preventDefault();
    const code = otp.join("");
    if (code.length < 6) return toast.error("Enter all 6 digits.");
    setLoading(true);
    try {
      const res = await api.post("/auth/verify-otp", { email, otp: code });
      login(res.data.user, res.data.token);
      toast.success("Email verified! Welcome 🎉");
      navigate("/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid OTP.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-box" style={{ textAlign: "center" }}>
        <div className="auth-logo">🎓 CareerAI</div>
        <h2 className="auth-title">Check your email</h2>
        <p className="auth-subtitle">We sent a 6-digit code to <strong style={{ color: "var(--primary)" }}>{email}</strong></p>

        <form onSubmit={submit}>
          <div className="otp-inputs">
            {otp.map((digit, i) => (
              <input
                key={i}
                ref={(el) => (refs.current[i] = el)}
                value={digit}
                maxLength={1}
                onChange={(e) => handleChange(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                inputMode="numeric"
              />
            ))}
          </div>
          <button className="btn btn-primary btn-full" disabled={loading}>
            {loading ? "Verifying..." : "Verify Email →"}
          </button>
        </form>
        <p className="auth-footer" style={{ marginTop: 16 }}>Code expires in 10 minutes.</p>
      </div>
    </div>
  );
}
