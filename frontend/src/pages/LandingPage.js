import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function LandingPage() {
  const { user } = useAuth();
  return (
    <div className="landing">
      <nav className="navbar">
        <Link to="/" className="navbar-brand">🎓 CareerAI</Link>
        <div className="navbar-nav">
          {user ? (
            <Link to="/dashboard" className="btn btn-primary">Dashboard</Link>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline">Log in</Link>
              <Link to="/register" className="btn btn-primary">Get Started</Link>
            </>
          )}
        </div>
      </nav>

      <section className="hero">
        <div className="hero-tag">✨ AI-Powered Career Guidance</div>
        <h1>Your Personalised <span>Career Roadmap</span> Starts Here</h1>
        <p>Tell us your degree, your dream career, and how much time you have. Our AI builds you a complete learning plan — with notes, interview prep, and real projects.</p>
        <div className="hero-btns">
          <Link to="/register" className="btn btn-primary" style={{ fontSize: 17, padding: "14px 36px" }}>
            Start for Free →
          </Link>
          <Link to="/login" className="btn btn-outline" style={{ fontSize: 17, padding: "14px 36px" }}>
            Log In
          </Link>
        </div>
      </section>

      <div className="features">
        {[
          { icon: "🗺️", title: "Personalised Roadmap", desc: "Get a week-by-week learning plan tailored to your degree, career goal, and available time." },
          { icon: "📚", title: "Detailed Study Notes", desc: "Comprehensive notes on every topic you need to master — written by AI, refined for clarity." },
          { icon: "💼", title: "Interview Preparation", desc: "50+ curated interview questions with model answers to help you land the job." },
          { icon: "🚀", title: "Real-World Projects", desc: "Hands-on projects that demonstrate your skills to future employers, with step-by-step guides." },
          { icon: "⏱️", title: "Time-Aware Planning", desc: "Whether you have 1 month or 1 year, the AI adjusts the plan to match your schedule." },
          { icon: "🔐", title: "Secure & Private", desc: "Your career plans are stored securely. Email verification ensures only you access your account." },
        ].map((f, i) => (
          <div className="feature-card" key={i}>
            <div className="feature-icon">{f.icon}</div>
            <h3>{f.title}</h3>
            <p>{f.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
