import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../utils/api";

const DEGREES = ["B.Tech", "B.Sc", "BCA", "MCA", "M.Tech", "MBA", "B.Com", "BBA", "Diploma", "Other"];

const CAREERS = [
  "Full Stack Development", "Frontend Development", "Backend Development",
  "Artificial Intelligence", "Machine Learning", "Data Science",
  "Data Analytics", "DevOps / Cloud", "Cybersecurity",
  "Android Development", "iOS Development", "UI/UX Design",
  "Blockchain Development", "Embedded Systems", "Game Development",
  "Product Management", "Digital Marketing", "Business Analyst",
];

const TIME_OPTIONS = [
  "1 Month", "2 Months", "3 Months", "6 Months", "1 Year", "2 Years"
];

const STEPS = ["Degree", "Career", "Timeline", "Submit"];

export default function CareerFormPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [degree, setDegree] = useState("");
  const [career, setCareer] = useState("");
  const [time, setTime] = useState("");
  const [additionalInfo, setAdditionalInfo] = useState("");
  const [loading, setLoading] = useState(false);

  const canNext = [
    !!degree, !!career, !!time
  ];

  const submit = async () => {
    setLoading(true);
    try {
      const res = await api.post("/career/generate", {
        degree, career,
        timeAvailable: time,
        additionalInfo,
      });
      toast.success("Career plan generated! 🎉");
      navigate(`/result/${res.data.planId}`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Generation failed.");
    } finally {
      setLoading(false);
    }
  };

  const progress = ((step) / (STEPS.length - 1)) * 100;

  return (
    <div className="career-form-page">
      <div className="career-form-box">
        <Link to="/dashboard" style={{ color: "var(--muted)", fontSize: 13, textDecoration: "none", display: "block", marginBottom: 16 }}>
          ← Back to Dashboard
        </Link>

        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>

        <div style={{ display: "flex", gap: 8, marginBottom: 28 }}>
          {STEPS.map((s, i) => (
            <span key={s} style={{
              fontSize: 12, padding: "4px 10px", borderRadius: 20,
              background: i <= step ? "rgba(99,102,241,0.2)" : "transparent",
              color: i <= step ? "var(--primary-light)" : "var(--muted)",
              border: "1px solid",
              borderColor: i <= step ? "var(--primary)" : "var(--border)",
            }}>{s}</span>
          ))}
        </div>

        {step === 0 && (
          <>
            <h2>What's your degree?</h2>
            <p>We'll tailor the curriculum to your academic background.</p>
            <div className="chips">
              {DEGREES.map((d) => (
                <div key={d} className={`chip ${degree === d ? "selected" : ""}`} onClick={() => setDegree(d)}>{d}</div>
              ))}
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <h2>Target career path?</h2>
            <p>Choose the career you want to build towards.</p>
            <div className="chips">
              {CAREERS.map((c) => (
                <div key={c} className={`chip ${career === c ? "selected" : ""}`} onClick={() => setCareer(c)}>{c}</div>
              ))}
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <h2>How much time do you have?</h2>
            <p>Be realistic — the AI will pace the plan accordingly.</p>
            <div className="time-options">
              {TIME_OPTIONS.map((t) => (
                <div key={t} className={`time-option ${time === t ? "selected" : ""}`} onClick={() => setTime(t)}>{t}</div>
              ))}
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <h2>Any extra context?</h2>
            <p>Optional: tell us about your current skill level, preferred stack, or goals.</p>
            <div className="input-group" style={{ marginTop: 12 }}>
              <label>Additional Information (optional)</label>
              <textarea
                rows={4}
                value={additionalInfo}
                onChange={(e) => setAdditionalInfo(e.target.value)}
                placeholder="e.g., I know basic HTML/CSS and want to focus on React and Node.js for a startup job..."
              />
            </div>
            <div style={{ background: "rgba(99,102,241,0.1)", border: "1px solid var(--border)", borderRadius: 10, padding: 16, marginBottom: 20 }}>
              <p style={{ fontSize: 13, color: "var(--muted)" }}>📋 <strong style={{ color: "var(--text)" }}>Summary</strong></p>
              <p style={{ fontSize: 14, marginTop: 8 }}>🎓 {degree} → 🚀 {career} → ⏱ {time}</p>
            </div>
          </>
        )}

        <div style={{ display: "flex", gap: 12, marginTop: 32 }}>
          {step > 0 && (
            <button className="btn btn-outline" onClick={() => setStep(step - 1)} style={{ flex: 1 }}>
              ← Back
            </button>
          )}
          {step < 3 ? (
            <button
              className="btn btn-primary"
              style={{ flex: 2 }}
              disabled={!canNext[step]}
              onClick={() => setStep(step + 1)}
            >
              Continue →
            </button>
          ) : (
            <button
              className="btn btn-primary"
              style={{ flex: 2 }}
              disabled={loading}
              onClick={submit}
            >
              {loading ? "🤖 AI is generating your plan..." : "Generate My Career Plan 🚀"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
