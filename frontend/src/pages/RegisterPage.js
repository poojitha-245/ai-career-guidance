import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../utils/api";
import { useAuth } from "../context/AuthContext";

export default function RegisterPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post("/auth/register", form);

      // If response has token — direct login (no OTP)
      if (res.data.token) {
        login(res.data.user, res.data.token);
        toast.success("Registration successful! Welcome 🎉");
        navigate("/dashboard");
      } else {
        // OTP flow
        toast.success("OTP sent to your email!");
        navigate("/verify-otp", { state: { email: form.email } });
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-box">
        <div className="auth-logo">🎓 CareerAI</div>
        <h2 className="auth-title">Create your account</h2>
        <p className="auth-subtitle">Start your personalised career journey today.</p>

        <form onSubmit={submit}>
          <div className="input-group">
            <label>Full Name</label>
            <input name="name" value={form.name} onChange={handle} placeholder="John Doe" required />
          </div>
          <div className="input-group">
            <label>Email Address</label>
            <input name="email" type="email" value={form.email} onChange={handle} placeholder="john@example.com" required />
          </div>
          <div className="input-group">
            <label>Password</label>
            <input name="password" type="password" value={form.password} onChange={handle} placeholder="Min. 6 characters" minLength={6} required />
          </div>
          <button className="btn btn-primary btn-full" disabled={loading}>
            {loading ? "Creating Account..." : "Create Account →"}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account? <Link to="/login" className="auth-link">Log in</Link>
        </p>
      </div>
    </div>
  );
}