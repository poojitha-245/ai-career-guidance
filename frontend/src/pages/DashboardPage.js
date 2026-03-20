import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../utils/api";
import { useAuth } from "../context/AuthContext";

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/career/my-plans").then((r) => {
      setPlans(r.data.plans || []);
      setLoading(false);
    });
  }, []);

  const handleLogout = () => { logout(); navigate("/"); };

  return (
    <div className="dashboard">
      <nav className="navbar">
        <Link to="/" className="navbar-brand">🎓 CareerAI</Link>
        <div className="navbar-nav">
          <Link to="/career-form" className="btn btn-primary">+ New Plan</Link>
          <button className="btn btn-outline" onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      <div className="welcome-banner">
        <div className="container">
          <h1>Hello, <span>{user?.name?.split(" ")[0]}</span> 👋</h1>
          <p style={{ color: "var(--muted)", marginTop: 8 }}>
            {plans.length === 0
              ? "You haven't created any career plans yet. Let's start your journey!"
              : `You have ${plans.length} career plan${plans.length > 1 ? "s" : ""}. Keep learning!`}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="loading-screen"><div className="spinner" /></div>
      ) : plans.length === 0 ? (
        <div className="empty-state">
          <div style={{ fontSize: 64, marginBottom: 16 }}>🚀</div>
          <h2>Create your first career plan</h2>
          <p>Tell us your degree, target role, and available time — we'll build a complete roadmap for you.</p>
          <Link to="/career-form" className="btn btn-primary" style={{ fontSize: 16 }}>
            Get Started →
          </Link>
        </div>
      ) : (
        <div className="plans-grid">
          {plans.map((plan) => (
            <Link to={`/result/${plan._id}`} className="plan-card" key={plan._id}>
              <span className="plan-badge">{plan.degree}</span>
              <h3 style={{ fontSize: 18, marginBottom: 8 }}>{plan.career}</h3>
              <p style={{ color: "var(--muted)", fontSize: 14, marginBottom: 12 }}>
                ⏱ {plan.timeAvailable}
              </p>
              <p style={{ color: "var(--muted)", fontSize: 13 }}>
                Created {new Date(plan.generatedAt).toLocaleDateString()}
              </p>
            </Link>
          ))}
          <Link to="/career-form" className="plan-card" style={{ border: "2px dashed var(--border)", textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, minHeight: 160 }}>
            <span style={{ fontSize: 36 }}>+</span>
            <span style={{ color: "var(--muted)" }}>New Career Plan</span>
          </Link>
        </div>
      )}
    </div>
  );
}
