import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../utils/api";

const YOUTUBE_VIDEOS = {
  "Full Stack Development": [
    { title: "Full Stack Web Dev for Beginners", id: "nu_pCVPKzTk", channel: "freeCodeCamp" },
    { title: "MERN Stack Full Course", id: "7CqJlxBYj-M", channel: "Traversy Media" },
    { title: "Full Stack Developer Roadmap", id: "GjCBe8TGBto", channel: "Fireship" },
  ],
  "Frontend Development": [
    { title: "HTML CSS JS Full Course", id: "mU6anWqZJcc", channel: "freeCodeCamp" },
    { title: "React Full Course 2024", id: "CgkZ7MvWUAA", channel: "Traversy Media" },
    { title: "Frontend Roadmap 2024", id: "9He4UBLyk8Y", channel: "Fireship" },
  ],
  "Backend Development": [
    { title: "Node.js Full Course", id: "Oe421EPjeBE", channel: "freeCodeCamp" },
    { title: "Backend Developer Roadmap", id: "tN6oJu2DqCM", channel: "Traversy Media" },
    { title: "REST API Tutorial", id: "fgTGADljAeg", channel: "Programming with Mosh" },
  ],
  "Artificial Intelligence": [
    { title: "AI for Beginners", id: "JMUxmLyrhSk", channel: "freeCodeCamp" },
    { title: "Neural Networks Explained", id: "aircAruvnKk", channel: "3Blue1Brown" },
    { title: "AI Roadmap 2024", id: "7xTGNNLPyMI", channel: "Fireship" },
  ],
  "Machine Learning": [
    { title: "Machine Learning Full Course", id: "NWONeJKn9Kc", channel: "freeCodeCamp" },
    { title: "ML for Beginners", id: "i_LwzRVP7bg", channel: "Traversy Media" },
    { title: "ML Roadmap 2024", id: "pAkSk1sTXJ0", channel: "Programming with Mosh" },
  ],
  "Data Science": [
    { title: "Data Science Full Course", id: "ua-CiDNNj30", channel: "freeCodeCamp" },
    { title: "Data Science Roadmap", id: "X3paOmcrTjQ", channel: "Ken Jee" },
    { title: "Python for Data Science", id: "LHBE6Q9XlzI", channel: "Programming with Mosh" },
  ],
  "DevOps / Cloud": [
    { title: "DevOps Full Course", id: "hQcFE0RD0cQ", channel: "freeCodeCamp" },
    { title: "Docker for Beginners", id: "fqMOX6JJhGo", channel: "TechWorld with Nana" },
    { title: "DevOps Roadmap 2024", id: "9pZ2xmsSDdo", channel: "TechWorld with Nana" },
  ],
  "Cybersecurity": [
    { title: "Cybersecurity Full Course", id: "U_P23SqJaDc", channel: "freeCodeCamp" },
    { title: "Ethical Hacking Course", id: "3Kq1MIfTGCE", channel: "freeCodeCamp" },
    { title: "Cybersecurity Roadmap", id: "mHv9L7oj2sA", channel: "NetworkChuck" },
  ],
  "Android Development": [
    { title: "Android Dev Full Course", id: "fis26HvvDII", channel: "freeCodeCamp" },
    { title: "Kotlin for Android", id: "F9UC9DY-vIU", channel: "Traversy Media" },
    { title: "Android Roadmap", id: "Tq_H_tKtMkw", channel: "Philipp Lackner" },
  ],
  "UI/UX Design": [
    { title: "UI/UX Design Full Course", id: "c9Wg6Cb_YlU", channel: "freeCodeCamp" },
    { title: "Figma for Beginners", id: "FTFaQWZBqQ8", channel: "Traversy Media" },
    { title: "UX Design Roadmap", id: "vKoSBi_I-Hs", channel: "AJ&Smart" },
  ],
};

const DEFAULT_VIDEOS = [
  { title: "How to Learn Programming", id: "mvK0UzFNw1Q", channel: "freeCodeCamp" },
  { title: "Developer Roadmap 2024", id: "7k7ETzqOxn8", channel: "Traversy Media" },
  { title: "Tips to Get Your First Job", id: "qgphP7YY9yE", channel: "Fireship" },
];

// ── PARSER — matches EXACT format the AI returns ───────────────────────────
// Format: Q1: question\nA1: answer\nHOW TO PREPARE: tips\nFOLLOW UP: followup
const parseQA = (text) => {
  if (!text || text.trim().length < 10) return [];

  const results = [];
  let currentSection = "BEGINNER";

  // Split text into lines
  const lines = text.split("\n").map(l => l.trim()).filter(l => l.length > 0);

  let i = 0;
  let currentQ = null;
  let currentA = "";
  let currentP = "";
  let currentF = "";
  let mode = "";

  const saveQuestion = () => {
    if (currentQ && currentQ.length > 3) {
      results.push({
        section: currentSection,
        question: currentQ,
        answer: currentA,
        prepare: currentP,
        followup: currentF
      });
    }
    currentQ = null;
    currentA = "";
    currentP = "";
    currentF = "";
    mode = "";
  };

  while (i < lines.length) {
    const line = lines[i];
    i++;

    // Detect section headers
    if (/^BEGINNER QUESTIONS/i.test(line)) { currentSection = "BEGINNER"; continue; }
    if (/^INTERMEDIATE QUESTIONS/i.test(line)) { currentSection = "INTERMEDIATE"; continue; }
    if (/^ADVANCED QUESTIONS/i.test(line)) { currentSection = "ADVANCED"; continue; }
    if (/^BEHAVIORAL QUESTIONS/i.test(line)) { currentSection = "BEHAVIORAL"; continue; }
    if (/^INTERVIEW SUCCESS TIPS/i.test(line)) { currentSection = "TIPS"; continue; }

    // Detect Q line: Q1: or Q1. or Q 1:
    const qMatch = line.match(/^Q\s*(\d+)\s*[:.]\s*(.+)/i);
    if (qMatch) {
      saveQuestion();
      currentQ = qMatch[2].trim();
      mode = "q";
      continue;
    }

    // Detect A line: A1: or A1. or A 1:
    const aMatch = line.match(/^A\s*(\d+)\s*[:.]\s*(.+)/i);
    if (aMatch) {
      currentA = aMatch[2].trim();
      mode = "a";
      continue;
    }

    // Detect HOW TO PREPARE
    const prepMatch = line.match(/^HOW TO PREPARE\s*[:.]\s*(.+)/i);
    if (prepMatch) {
      currentP = prepMatch[1].trim();
      mode = "p";
      continue;
    }

    // Detect FOLLOW UP
    const followMatch = line.match(/^FOLLOW.?UP\s*[:.]\s*(.+)/i);
    if (followMatch) {
      currentF = followMatch[1].trim();
      mode = "f";
      continue;
    }

    // Append continuation lines to current mode
    if (mode === "q") currentQ += " " + line;
    else if (mode === "a") currentA += " " + line;
    else if (mode === "p") currentP += " " + line;
    else if (mode === "f") currentF += " " + line;
  }

  // Save last question
  saveQuestion();

  return results;
};

// ── SECTION PARSER ─────────────────────────────────────────────────────────
const parseSections = (text) => {
  if (!text) return [{ title: "Content", body: "" }];
  const lines = text.split("\n");
  const sections = [];
  let current = null;
  const isHeader = (t) => {
    if (t.length < 3 || t.length > 100) return false;
    return /^(PHASE|CHAPTER|OVERVIEW|TOOLS|DAILY|JOB READY|PROJECT \d|BEGINNER PROJ|INTERMEDIATE PROJ|ADVANCED PROJ|PORTFOLIO|GITHUB|CAREER OVERVIEW|BEST PRACT)/i.test(t) ||
      /^[🎯📚💡⚡📅🚀🌟🎓]/u.test(t);
  };
  lines.forEach(line => {
    const t = line.trim();
    if (!t) { if (current) current.body += "\n"; return; }
    if (isHeader(t)) {
      if (current && current.body.trim()) sections.push(current);
      current = { title: t.replace(/^[🎯📚💡⚡📅🚀🌟🎓]\s*/u, "").replace(/:$/, ""), body: "" };
    } else {
      if (!current) current = { title: "Introduction", body: "" };
      current.body += line + "\n";
    }
  });
  if (current && current.body.trim()) sections.push(current);
  return sections.length > 0 ? sections : [{ title: "Content", body: text }];
};

const TABS = [
  { key: "plan", label: "Roadmap", icon: "🗺️" },
  { key: "notes", label: "Study Notes", icon: "📚" },
  { key: "interviewQuestions", label: "Interview Prep", icon: "💼" },
  { key: "projects", label: "Projects", icon: "🚀" },
  { key: "videos", label: "Videos", icon: "▶️" },
];

const COLORS = [
  { bg: "rgba(99,102,241,0.08)", border: "#6366f1", icon: "🎯" },
  { bg: "rgba(34,211,238,0.08)", border: "#22d3ee", icon: "📘" },
  { bg: "rgba(16,185,129,0.08)", border: "#10b981", icon: "⚡" },
  { bg: "rgba(245,158,11,0.08)", border: "#f59e0b", icon: "🔥" },
  { bg: "rgba(239,68,68,0.08)", border: "#ef4444", icon: "🚀" },
  { bg: "rgba(168,85,247,0.08)", border: "#a855f7", icon: "💡" },
  { bg: "rgba(236,72,153,0.08)", border: "#ec4899", icon: "🌟" },
];

const BADGES = {
  BEGINNER: { color: "#10b981", bg: "rgba(16,185,129,0.15)", label: "🟢 Beginner" },
  INTERMEDIATE: { color: "#f59e0b", bg: "rgba(245,158,11,0.15)", label: "🟡 Intermediate" },
  ADVANCED: { color: "#ef4444", bg: "rgba(239,68,68,0.15)", label: "🔴 Advanced" },
  BEHAVIORAL: { color: "#a855f7", bg: "rgba(168,85,247,0.15)", label: "💼 Behavioral" },
  TIPS: { color: "#22d3ee", bg: "rgba(34,211,238,0.15)", label: "🎯 Tips" },
};

export default function ResultPage() {
  const { planId } = useParams();
  const [plan, setPlan] = useState(null);
  const [activeTab, setActiveTab] = useState("plan");
  const [loading, setLoading] = useState(true);
  const [expandedSections, setExpandedSections] = useState({});
  const [expandedQA, setExpandedQA] = useState({});
  const [qaFilter, setQaFilter] = useState("ALL");

  useEffect(() => {
    api.get("/career/my-plans/" + planId).then(r => {
      setPlan(r.data.plan);
      setLoading(false);
    });
  }, [planId]);

  useEffect(() => { setExpandedSections({}); setExpandedQA({}); }, [activeTab]);

  if (loading) return (
    <div style={{ height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#080810" }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ width: 72, height: 72, borderRadius: "50%", background: "rgba(99,102,241,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, margin: "0 auto 16px", animation: "p 1.5s ease-in-out infinite" }}>🤖</div>
        <p style={{ color: "#94a3b8", fontFamily: "sans-serif" }}>Loading your career plan...</p>
        <style>{`@keyframes p{0%,100%{transform:scale(1)}50%{transform:scale(1.15)}}`}</style>
      </div>
    </div>
  );

  const videos = YOUTUBE_VIDEOS[plan.career] || DEFAULT_VIDEOS;
  const qaItems = parseQA(plan.interviewQuestions || "");
  const filteredQA = qaFilter === "ALL" ? qaItems : qaItems.filter(q => q.section === qaFilter);
  const sections = (activeTab !== "videos" && activeTab !== "interviewQuestions") ? parseSections(plan[activeTab]) : [];

  return (
    <div style={{ minHeight: "100vh", background: "#080810", fontFamily: "'DM Sans',sans-serif" }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@700;800&display=swap" rel="stylesheet" />
      <style>{`*{box-sizing:border-box;margin:0;padding:0}::-webkit-scrollbar{width:5px}::-webkit-scrollbar-thumb{background:#6366f1;border-radius:3px}.hv{transition:all 0.2s;cursor:pointer}.hv:hover{transform:translateY(-1px)}.chv{transition:all 0.25s}.chv:hover{transform:translateY(-2px);box-shadow:0 8px 28px rgba(99,102,241,0.12)}@keyframes fi{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}.fi{animation:fi 0.3s ease forwards}`}</style>

      {/* Navbar */}
      <div style={{ background: "rgba(8,8,16,0.97)", borderBottom: "1px solid rgba(99,102,241,0.15)", padding: "16px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 100, backdropFilter: "blur(12px)" }}>
        <Link to="/" style={{ textDecoration: "none", fontFamily: "'Playfair Display',serif", fontSize: 20, fontWeight: 800, color: "#6366f1" }}>🎓 CareerAI</Link>
        <div style={{ display: "flex", gap: 8 }}>
          <Link to="/dashboard" style={{ textDecoration: "none", padding: "8px 16px", borderRadius: 8, border: "1px solid rgba(99,102,241,0.25)", color: "#94a3b8", fontSize: 13 }}>← Dashboard</Link>
          <Link to="/career-form" style={{ textDecoration: "none", padding: "8px 16px", borderRadius: 8, background: "#6366f1", color: "#fff", fontSize: 13, fontWeight: 700 }}>+ New Plan</Link>
        </div>
      </div>

      {/* Hero */}
      <div style={{ background: "linear-gradient(135deg,rgba(99,102,241,0.1) 0%,rgba(34,211,238,0.04) 100%)", borderBottom: "1px solid rgba(99,102,241,0.1)", padding: "36px 24px" }}>
        <div style={{ maxWidth: 960, margin: "0 auto" }}>
          <div style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
            {[
              { t: "🎓 " + plan.degree, c: "#818cf8", bg: "rgba(99,102,241,0.12)", bc: "rgba(99,102,241,0.28)" },
              { t: "⏱ " + plan.timeAvailable, c: "#22d3ee", bg: "rgba(34,211,238,0.1)", bc: "rgba(34,211,238,0.25)" },
              { t: "✅ AI Generated", c: "#10b981", bg: "rgba(16,185,129,0.1)", bc: "rgba(16,185,129,0.25)" }
            ].map((b, i) => (
              <span key={i} style={{ background: b.bg, border: "1px solid " + b.bc, color: b.c, borderRadius: 20, padding: "3px 12px", fontSize: 12, fontWeight: 600 }}>{b.t}</span>
            ))}
          </div>
          <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: "clamp(22px,4vw,40px)", fontWeight: 800, color: "#fff", marginBottom: 8 }}>
            Your <span style={{ color: "#6366f1" }}>{plan.career}</span> Career Plan
          </h1>
          <p style={{ color: "#94a3b8", fontSize: 14 }}>Complete guide from beginner to pro — roadmap, notes, interview Q&A, projects & videos.</p>
        </div>
      </div>

      <div style={{ maxWidth: 980, margin: "0 auto", padding: "24px 16px" }}>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 7, marginBottom: 24, flexWrap: "wrap" }}>
          {TABS.map(tab => (
            <button key={tab.key} className="hv" onClick={() => setActiveTab(tab.key)} style={{ padding: "9px 16px", borderRadius: 10, fontSize: 13, fontWeight: 600, fontFamily: "inherit", background: activeTab === tab.key ? "#6366f1" : "rgba(255,255,255,0.04)", color: activeTab === tab.key ? "#fff" : "#94a3b8", border: "1px solid " + (activeTab === tab.key ? "#6366f1" : "rgba(255,255,255,0.07)"), boxShadow: activeTab === tab.key ? "0 5px 18px rgba(99,102,241,0.28)" : "none" }}>
              {tab.icon} {tab.label}
              {tab.key === "interviewQuestions" && qaItems.length > 0 && (
                <span style={{ marginLeft: 6, background: "rgba(255,255,255,0.2)", borderRadius: 8, padding: "1px 6px", fontSize: 10 }}>{qaItems.length}</span>
              )}
            </button>
          ))}
        </div>

        {/* ── INTERVIEW TAB ── */}
        {activeTab === "interviewQuestions" && (
          <div className="fi">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18, flexWrap: "wrap", gap: 10 }}>
              <div>
                <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 24, color: "#fff", marginBottom: 3 }}>💼 Interview Preparation</h2>
                <p style={{ color: "#94a3b8", fontSize: 13 }}>
                  {qaItems.length > 0 ? qaItems.length + " questions • Click any question to see the answer" : "Generate a new plan to see Q&A format"}
                </p>
              </div>
              <button onClick={() => window.print()} style={{ background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.25)", color: "#10b981", padding: "7px 14px", borderRadius: 8, fontSize: 12, fontFamily: "inherit", fontWeight: 600, cursor: "pointer" }}>🖨️ Print</button>
            </div>

            {/* Filters */}
            <div style={{ display: "flex", gap: 7, marginBottom: 20, flexWrap: "wrap" }}>
              {["ALL", "BEGINNER", "INTERMEDIATE", "ADVANCED", "BEHAVIORAL"].map(f => {
                const b = BADGES[f] || { color: "#94a3b8", bg: "rgba(255,255,255,0.07)", label: "📋 All" };
                const count = f === "ALL" ? qaItems.length : qaItems.filter(q => q.section === f).length;
                if (f !== "ALL" && count === 0) return null;
                return (
                  <button key={f} className="hv" onClick={() => setQaFilter(f)} style={{ padding: "6px 13px", borderRadius: 18, fontSize: 12, fontWeight: 600, fontFamily: "inherit", background: qaFilter === f ? b.bg : "rgba(255,255,255,0.03)", color: qaFilter === f ? b.color : "#64748b", border: "1px solid " + (qaFilter === f ? b.color + "45" : "rgba(255,255,255,0.06)") }}>
                    {f === "ALL" ? "📋 All" : b.label} ({count})
                  </button>
                );
              })}
            </div>

            {/* Q&A list */}
            {filteredQA.length === 0 ? (
              <div style={{ textAlign: "center", padding: "50px 20px", background: "rgba(255,255,255,0.02)", borderRadius: 14, border: "1px solid rgba(255,255,255,0.06)" }}>
                <div style={{ fontSize: 44, marginBottom: 14 }}>😕</div>
                <h3 style={{ color: "#fff", marginBottom: 8 }}>No questions found</h3>
                <p style={{ color: "#64748b", marginBottom: 18, fontSize: 14 }}>Please generate a NEW career plan to get questions in Q&A format.</p>
                <Link to="/career-form" style={{ textDecoration: "none", background: "#6366f1", color: "#fff", padding: "10px 22px", borderRadius: 9, fontWeight: 700, fontSize: 13 }}>Generate New Plan →</Link>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {filteredQA.map((qa, idx) => {
                  const badge = BADGES[qa.section] || BADGES.BEGINNER;
                  const isOpen = expandedQA[idx];
                  return (
                    <div key={idx} className="chv" style={{ background: isOpen ? "rgba(99,102,241,0.05)" : "rgba(255,255,255,0.02)", border: "1px solid " + (isOpen ? "rgba(99,102,241,0.28)" : "rgba(255,255,255,0.06)"), borderRadius: 13, overflow: "hidden" }}>

                      {/* Question */}
                      <div onClick={() => setExpandedQA(p => ({ ...p, [idx]: !p[idx] }))} style={{ padding: "15px 18px", display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, cursor: "pointer", userSelect: "none" }}>
                        <div style={{ display: "flex", alignItems: "flex-start", gap: 11, flex: 1 }}>
                          <div style={{ background: isOpen ? "#6366f1" : "rgba(99,102,241,0.15)", color: isOpen ? "#fff" : "#818cf8", borderRadius: 7, padding: "3px 8px", fontSize: 12, fontWeight: 800, flexShrink: 0, marginTop: 2, minWidth: 32, textAlign: "center" }}>Q{idx + 1}</div>
                          <div style={{ flex: 1 }}>
                            <span style={{ background: badge.bg, color: badge.color, borderRadius: 7, padding: "2px 8px", fontSize: 11, fontWeight: 700, display: "inline-block", marginBottom: 5 }}>{badge.label}</span>
                            <p style={{ color: isOpen ? "#fff" : "#e2e8f0", fontSize: 15, fontWeight: 600, lineHeight: 1.5 }}>{qa.question}</p>
                          </div>
                        </div>
                        <div style={{ width: 26, height: 26, borderRadius: "50%", background: "rgba(255,255,255,0.05)", display: "flex", alignItems: "center", justifyContent: "center", color: "#64748b", fontSize: 12, flexShrink: 0, transition: "transform 0.25s", transform: isOpen ? "rotate(180deg)" : "rotate(0)" }}>▾</div>
                      </div>

                      {/* Answer */}
                      {isOpen && (
                        <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                          {/* Answer box */}
                          <div style={{ padding: "18px 18px", borderBottom: (qa.prepare || qa.followup) ? "1px solid rgba(255,255,255,0.05)" : "none" }}>
                            <div style={{ display: "inline-flex", alignItems: "center", gap: 5, background: "rgba(16,185,129,0.14)", color: "#10b981", borderRadius: 6, padding: "3px 9px", fontSize: 11, fontWeight: 800, marginBottom: 10 }}>✅ ANSWER</div>
                            <p style={{ color: "#cbd5e1", fontSize: 15, lineHeight: 1.85 }}>{qa.answer}</p>
                          </div>

                          {/* How to prepare */}
                          {qa.prepare && (
                            <div style={{ padding: "15px 18px", background: "rgba(245,158,11,0.04)", borderBottom: qa.followup ? "1px solid rgba(255,255,255,0.05)" : "none" }}>
                              <div style={{ display: "inline-flex", alignItems: "center", gap: 5, background: "rgba(245,158,11,0.16)", color: "#f59e0b", borderRadius: 6, padding: "3px 9px", fontSize: 11, fontWeight: 800, marginBottom: 9 }}>📝 HOW TO PREPARE</div>
                              <p style={{ color: "#fcd34d", fontSize: 14, lineHeight: 1.8 }}>{qa.prepare}</p>
                            </div>
                          )}

                          {/* Follow up */}
                          {qa.followup && (
                            <div style={{ padding: "15px 18px", background: "rgba(168,85,247,0.04)" }}>
                              <div style={{ display: "inline-flex", alignItems: "center", gap: 5, background: "rgba(168,85,247,0.16)", color: "#a855f7", borderRadius: 6, padding: "3px 9px", fontSize: 11, fontWeight: 800, marginBottom: 9 }}>🔁 FOLLOW UP QUESTION</div>
                              <p style={{ color: "#d8b4fe", fontSize: 14, lineHeight: 1.8, fontStyle: "italic" }}>{qa.followup}</p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ── VIDEOS TAB ── */}
        {activeTab === "videos" && (
          <div className="fi">
            <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 24, color: "#fff", marginBottom: 5 }}>▶️ Recommended Videos</h2>
            <p style={{ color: "#94a3b8", fontSize: 13, marginBottom: 20 }}>Handpicked YouTube videos for {plan.career}</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {videos.map((v, i) => (
                <a key={i} href={"https://www.youtube.com/watch?v=" + v.id} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }} className="chv">
                  <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(99,102,241,0.14)", borderRadius: 13, overflow: "hidden", display: "flex" }}>
                    <div style={{ position: "relative", minWidth: 200, height: 120 }}>
                      <img src={"https://img.youtube.com/vi/" + v.id + "/mqdefault.jpg"} alt={v.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} onError={e => { e.target.style.display = "none"; }} />
                      <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <div style={{ width: 42, height: 42, borderRadius: "50%", background: "rgba(255,0,0,0.88)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, color: "#fff" }}>▶</div>
                      </div>
                    </div>
                    <div style={{ padding: "16px 20px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
                      <span style={{ color: "#ef4444", fontSize: 10, fontWeight: 800, letterSpacing: 1, marginBottom: 6 }}>YOUTUBE • {v.channel}</span>
                      <h3 style={{ color: "#fff", fontSize: 15, fontWeight: 700, marginBottom: 8, lineHeight: 1.4 }}>{v.title}</h3>
                      <span style={{ color: "#6366f1", fontSize: 12, fontWeight: 600 }}>Watch on YouTube →</span>
                    </div>
                  </div>
                </a>
              ))}
            </div>
            <div style={{ marginTop: 18, background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.16)", borderRadius: 13, padding: 20, display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
              <div>
                <h3 style={{ color: "#fff", fontSize: 15, fontWeight: 700, marginBottom: 3 }}>🔍 Find More Videos</h3>
                <p style={{ color: "#94a3b8", fontSize: 12 }}>Search YouTube for more {plan.career} tutorials</p>
              </div>
              <a href={"https://www.youtube.com/results?search_query=" + encodeURIComponent(plan.career + " tutorial beginners 2024")} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none", background: "#ef4444", color: "#fff", padding: "9px 18px", borderRadius: 8, fontWeight: 700, fontSize: 12 }}>▶ Search YouTube</a>
            </div>
          </div>
        )}

        {/* ── OTHER TABS ── */}
        {activeTab !== "videos" && activeTab !== "interviewQuestions" && (
          <div className="fi">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20, flexWrap: "wrap", gap: 10 }}>
              <div>
                <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 24, color: "#fff", marginBottom: 3 }}>
                  {TABS.find(t => t.key === activeTab)?.icon} {TABS.find(t => t.key === activeTab)?.label}
                </h2>
                <p style={{ color: "#94a3b8", fontSize: 13 }}>{sections.length} sections • Click to expand</p>
              </div>
              <div style={{ display: "flex", gap: 7 }}>
                <button onClick={() => { const all = {}; sections.forEach((_, i) => all[i] = true); setExpandedSections(all); }} style={{ background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.2)", color: "#818cf8", padding: "6px 13px", borderRadius: 7, fontSize: 12, fontFamily: "inherit", fontWeight: 600, cursor: "pointer" }}>Expand All</button>
                <button onClick={() => setExpandedSections({})} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", color: "#94a3b8", padding: "6px 13px", borderRadius: 7, fontSize: 12, fontFamily: "inherit", fontWeight: 600, cursor: "pointer" }}>Collapse All</button>
                <button onClick={() => window.print()} style={{ background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.2)", color: "#10b981", padding: "6px 13px", borderRadius: 7, fontSize: 12, fontFamily: "inherit", fontWeight: 600, cursor: "pointer" }}>🖨️ Print</button>
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 11 }}>
              {sections.map((section, idx) => {
                const color = COLORS[idx % COLORS.length];
                const isOpen = expandedSections[idx] !== false && (expandedSections[idx] === true || idx === 0);
                return (
                  <div key={idx} className="chv" style={{ background: isOpen ? color.bg : "rgba(255,255,255,0.02)", border: "1px solid " + (isOpen ? color.border + "42" : "rgba(255,255,255,0.06)"), borderRadius: 13, overflow: "hidden" }}>
                    <div onClick={() => setExpandedSections(p => ({ ...p, [idx]: !p[idx] }))} style={{ padding: "15px 18px", display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer", userSelect: "none" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
                        <div style={{ width: 36, height: 36, borderRadius: 8, background: "rgba(255,255,255,0.04)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0, border: "1px solid " + color.border + "28" }}>{color.icon}</div>
                        <div>
                          <div style={{ color: "#fff", fontWeight: 700, fontSize: 14 }}>{section.title}</div>
                          {!isOpen && <div style={{ color: "#475569", fontSize: 11, marginTop: 1 }}>Click to expand</div>}
                        </div>
                      </div>
                      <div style={{ width: 26, height: 26, borderRadius: "50%", background: "rgba(255,255,255,0.04)", display: "flex", alignItems: "center", justifyContent: "center", color: "#64748b", fontSize: 12, transition: "transform 0.25s", transform: isOpen ? "rotate(180deg)" : "rotate(0)" }}>▾</div>
                    </div>
                    {isOpen && (
                      <div style={{ padding: "0 18px 18px", borderTop: "1px solid rgba(255,255,255,0.05)" }}>
                        <div style={{ paddingTop: 14 }}>
                          {section.body.split("\n").map((line, li) => {
                            const t = line.trim();
                            if (!t) return <div key={li} style={{ height: 6 }} />;
                            if (t.startsWith("- ") || t.startsWith("• ")) return (
                              <div key={li} style={{ display: "flex", gap: 8, marginBottom: 6, alignItems: "flex-start" }}>
                                <span style={{ color: color.border, fontSize: 14, lineHeight: 1.6, flexShrink: 0 }}>•</span>
                                <span style={{ color: "#cbd5e1", fontSize: 14, lineHeight: 1.75 }}>{t.replace(/^[-•]\s/, "")}</span>
                              </div>
                            );
                            if (/^\d+\.\s/.test(t)) {
                              const num = t.match(/^(\d+)\./)[1];
                              return (
                                <div key={li} style={{ display: "flex", gap: 9, marginBottom: 8, alignItems: "flex-start" }}>
                                  <span style={{ background: color.border + "20", color: color.border, borderRadius: 5, padding: "1px 6px", fontSize: 11, fontWeight: 800, flexShrink: 0, marginTop: 2 }}>{num}</span>
                                  <span style={{ color: "#cbd5e1", fontSize: 14, lineHeight: 1.75 }}>{t.replace(/^\d+\.\s/, "")}</span>
                                </div>
                              );
                            }
                            return <p key={li} style={{ color: "#94a3b8", fontSize: 14, lineHeight: 1.8, marginBottom: 6 }}>{t}</p>;
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Bottom */}
        <div style={{ marginTop: 32, display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
          <button onClick={() => window.print()} style={{ background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.2)", color: "#818cf8", padding: "10px 22px", borderRadius: 8, fontFamily: "inherit", fontWeight: 600, fontSize: 13, cursor: "pointer" }}>🖨️ Save as PDF</button>
          <Link to="/career-form" style={{ textDecoration: "none", background: "#6366f1", color: "#fff", padding: "10px 22px", borderRadius: 8, fontWeight: 700, fontSize: 13 }}>Create Another Plan →</Link>
        </div>
      </div>
    </div>
  );
}