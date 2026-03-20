const User = require("../models/User");

const callGroq = async (groqKey, systemMsg, userMsg, maxTokens) => {
  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": "Bearer " + groqKey,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: systemMsg },
        { role: "user", content: userMsg }
      ],
      temperature: 0.7,
      max_tokens: maxTokens
    })
  });
  const data = await response.json();
  if (data.error) throw new Error(data.error.message);
  return data.choices[0].message.content || "";
};

const safeParseJSON = (text) => {
  try {
    return JSON.parse(text);
  } catch (e) {
    try {
      const cleaned = text.replace(/\t/g, " ").replace(/\r/g, " ").replace(/[\u0000-\u001F]/g, " ");
      const m = cleaned.match(/\{[\s\S]*\}/);
      return m ? JSON.parse(m[0]) : null;
    } catch (e2) {
      return null;
    }
  }
};

// Convert ANY value to a clean string
const toString = (value) => {
  if (!value) return "Not generated";
  if (typeof value === "string") return value;
  if (Array.isArray(value)) {
    return value.map((item, idx) => {
      if (typeof item === "string") return (idx + 1) + ". " + item;
      if (typeof item === "object") {
        return Object.entries(item).map(([k, v]) => {
          if (Array.isArray(v)) return k + ": " + v.join(", ");
          return k + ": " + v;
        }).join("\n");
      }
      return String(item);
    }).join("\n\n");
  }
  if (typeof value === "object") {
    return Object.entries(value).map(([k, v]) => {
      if (Array.isArray(v)) return k + ": " + v.join(", ");
      if (typeof v === "object") return k + ": " + JSON.stringify(v);
      return k + ": " + v;
    }).join("\n");
  }
  return String(value);
};

exports.generatePlan = async (req, res) => {
  try {
    const { degree, career, timeAvailable, additionalInfo } = req.body;
    if (!degree || !career || !timeAvailable)
      return res.status(400).json({ message: "Degree, career, and time are required." });

    const groqKey = process.env.GROQ_API_KEY;
    if (!groqKey) return res.status(500).json({ message: "GROQ API key missing!" });

    console.log("Generating plan for:", career);

    // ── STEP 1: Generate main content ──────────────────────────────────────
    console.log("Step 1: Generating roadmap, notes, projects...");
    const mainPrompt = "Create career guidance for a " + degree + " student targeting " + career + " in " + timeAvailable + ". Info: " + (additionalInfo || "None") + ". Reply ONLY with valid JSON where ALL values are plain strings not arrays or objects: {\"plan\":\"string value here\",\"notes\":\"string value here\",\"projects\":\"string value here\"}. For plan value write as plain text: CAREER OVERVIEW with salary and scope then PHASE 1 BEGINNER with resources then PHASE 2 FUNDAMENTALS then PHASE 3 INTERMEDIATE then PHASE 4 ADVANCED then PHASE 5 JOB READY then TOOLS AND TECHNOLOGIES then DAILY STUDY SCHEDULE. For notes value write as plain text: CHAPTER 1 INTRODUCTION then CHAPTER 2 CORE FUNDAMENTALS 12 concepts then CHAPTER 3 INTERMEDIATE 8 topics then CHAPTER 4 ADVANCED 6 topics then CHAPTER 5 BEST PRACTICES then CHAPTER 6 TOOLS then CHAPTER 7 CASE STUDIES. For projects value write as plain text: 10 projects each with PROJECT 1 NAME then DIFFICULTY then TIME then DESCRIPTION then TECH STACK then FEATURES then STEPS then SKILLS then TIPS then DEPLOYMENT. All values must be plain text strings only.";

    let mainText = "";
    try {
      mainText = await callGroq(groqKey, "You are a career counselor. Reply with valid JSON only. All JSON values must be plain strings not arrays or objects. No markdown. No extra text.", mainPrompt, 6000);
      console.log("Step 1 done. Length:", mainText.length);
    } catch (err) {
      console.error("Step 1 failed:", err.message);
      return res.status(500).json({ message: "AI error: " + err.message });
    }

    // ── STEP 2: Generate interview questions ───────────────────────────────
    console.log("Step 2: Generating interview questions...");
    const interviewPrompt = "Write 10 interview questions for " + career + " role. Use this EXACT format:\n\nQ1: What is " + career + "?\nA1: Write a detailed answer of at least 4 sentences with real world example.\nHOW TO PREPARE: Write specific preparation tips.\nFOLLOW UP: Write one follow up question.\n\nQ2: [next question]\nA2: [detailed answer]\nHOW TO PREPARE: [tips]\nFOLLOW UP: [follow up]\n\nWrite Q1 to Q4 as beginner questions.\nWrite Q5 to Q7 as intermediate questions.\nWrite Q8 to Q10 as advanced questions.\nStart directly with Q1. No introduction.";

    let interviewText = "";
    try {
      interviewText = await callGroq(groqKey, "You are an interview coach. Write Q&A exactly as instructed. Start with Q1 directly.", interviewPrompt, 3000);
      console.log("Step 2 done. Length:", interviewText.length);
      console.log("Sample:", interviewText.substring(0, 150));
    } catch (err) {
      console.error("Step 2 failed:", err.message);
      interviewText = "Q1: What is " + career + "?\nA1: " + career + " is an important field in technology. It requires strong technical skills and problem solving ability. Professionals need to stay updated with latest trends. Many top companies hire skilled " + career + " professionals.\nHOW TO PREPARE: Study the core fundamentals and practice regularly with projects.\nFOLLOW UP: What are the most important skills for this role?";
    }

    // ── STEP 3: Parse JSON ─────────────────────────────────────────────────
    let parsed = safeParseJSON(mainText);
    if (!parsed) {
      console.error("JSON parse failed. Sample:", mainText.substring(0, 200));
      return res.status(500).json({ message: "Parsing failed. Please try again." });
    }
    console.log("Step 3: JSON parsed. Converting all values to strings...");

    // Convert ALL fields to strings to avoid Cast errors
    const planStr = toString(parsed.plan);
    const notesStr = toString(parsed.notes);
    const projectsStr = toString(parsed.projects);

    console.log("Plan length:", planStr.length);
    console.log("Notes length:", notesStr.length);
    console.log("Projects length:", projectsStr.length);

    // ── STEP 4: Save to MongoDB ────────────────────────────────────────────
    const user = await User.findById(req.user._id);
    user.careerPlans.push({
      degree: degree,
      career: career,
      timeAvailable: timeAvailable,
      plan: planStr,
      notes: notesStr,
      interviewQuestions: interviewText,
      projects: projectsStr
    });
    await user.save();
    console.log("Step 4: Saved! Total plans:", user.careerPlans.length);

    res.json({
      message: "Career plan generated!",
      data: {
        plan: planStr,
        notes: notesStr,
        interviewQuestions: interviewText,
        projects: projectsStr
      },
      planId: user.careerPlans[user.careerPlans.length - 1]._id
    });

  } catch (err) {
    console.error("Generation error:", err.message);
    res.status(500).json({ message: "Failed: " + err.message });
  }
};

exports.getMyPlans = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({ plans: user.careerPlans });
  } catch (err) {
    res.status(500).json({ message: "Server error.", error: err.message });
  }
};

exports.getPlanById = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const plan = user.careerPlans.id(req.params.planId);
    if (!plan) return res.status(404).json({ message: "Plan not found." });
    res.json({ plan });
  } catch (err) {
    res.status(500).json({ message: "Server error.", error: err.message });
  }
};