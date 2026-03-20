require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

async function testGeneration() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB connected");

    // Find any user
    const user = await User.findOne();
    if (!user) {
      console.log("❌ No users found! Please register on the website first.");
      mongoose.disconnect();
      return;
    }
    console.log("✅ Found user:", user.email);

    // Test Groq API call
    console.log("\nTesting career plan generation...");
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + process.env.GROQ_API_KEY,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: "Reply with valid JSON only." },
          { role: "user", content: "Reply with this exact JSON: {\"plan\":\"test plan\",\"notes\":\"test notes\",\"projects\":\"test projects\"}" }
        ],
        max_tokens: 100
      })
    });

    const data = await response.json();
    if (data.error) {
      console.log("❌ Groq error:", data.error.message);
      mongoose.disconnect();
      return;
    }

    const text = data.choices[0].message.content;
    console.log("✅ Groq response:", text);

    // Try saving to MongoDB
    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch(e) {
      const m = text.match(/\{[\s\S]*\}/);
      parsed = m ? JSON.parse(m[0]) : null;
    }

    if (!parsed) {
      console.log("❌ JSON parse failed! Raw text:", text);
      mongoose.disconnect();
      return;
    }

    console.log("✅ JSON parsed successfully");

    // Save test plan
    user.careerPlans.push({
      degree: "B.Tech",
      career: "Test Career",
      timeAvailable: "3 Months",
      plan: parsed.plan,
      notes: parsed.notes,
      interviewQuestions: "Q1: Test question\nA1: Test answer\nHOW TO PREPARE: Test prep\nFOLLOW UP: Test followup",
      projects: parsed.projects
    });

    await user.save();
    console.log("✅ Test plan saved to MongoDB!");
    console.log("Total plans now:", user.careerPlans.length);

    mongoose.disconnect();
  } catch (err) {
    console.error("❌ Error:", err.message);
    mongoose.disconnect();
  }
}

testGeneration();