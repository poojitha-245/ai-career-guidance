require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

mongoose.connect(process.env.MONGO_URI).then(async () => {
  const u = await User.findOne().sort({ createdAt: -1 });
  
  if (!u) {
    console.log("No user found!");
    mongoose.disconnect();
    return;
  }

  console.log("User:", u.email);
  console.log("Total plans:", u.careerPlans.length);

  if (u.careerPlans.length === 0) {
    console.log("No career plans found! Please generate a new plan.");
    mongoose.disconnect();
    return;
  }

  const p = u.careerPlans[u.careerPlans.length - 1];
  console.log("\n=== LATEST PLAN ===");
  console.log("Career:", p.career);
  console.log("Degree:", p.degree);
  console.log("\n=== INTERVIEW QUESTIONS (first 500 chars) ===");
  console.log(p.interviewQuestions ? p.interviewQuestions.substring(0, 500) : "EMPTY - No interview questions stored!");
  
  mongoose.disconnect();
}).catch(err => {
  console.error("Error:", err.message);
  mongoose.disconnect();
});