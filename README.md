🎓 AI Career Guidance Web Application
A full-stack web application that helps students plan their career journey from absolute beginner to professional level using AI. Students sign up, choose their degree and target career, and get a complete personalised learning roadmap — including study notes, interview questions with answers, project ideas, and YouTube video recommendations.

🌟 Features

🔐 Secure Authentication — Email OTP verification + JWT tokens + bcrypt password hashing
🤖 AI-Powered Career Plans — Groq Llama 3.3 AI generates detailed personalised roadmaps
🗺️ Learning Roadmap — 5-phase plan from beginner to job-ready with daily schedule
📚 Study Notes — 7-chapter comprehensive notes covering all concepts
💼 Interview Preparation — Q&A format with detailed answers, HOW TO PREPARE tips, and follow-up questions
🚀 Project Ideas — 10 projects from beginner to advanced with step-by-step guides
▶️ YouTube Videos — Handpicked video recommendations for each career
📊 Dashboard — View and manage all your career plans
🗄️ MongoDB Storage — All enrolled students and plans stored securely



🛠️ Tech Stack
Frontend
TechnologyPurposeReact.jsUI frameworkReact Router DOMPage navigationAxiosAPI callsReact Hot ToastNotificationsReact MarkdownRender markdown content
Backend
TechnologyPurposeNode.jsRuntime environmentExpress.jsWeb frameworkMongoDB + MongooseDatabaseJWTAuthentication tokensBcryptjsPassword hashingNodemailerOTP email sendingGroq SDKAI career plan generation

📁 Project Structure
ai-career-guidance/
├── backend/
│   ├── controllers/
│   │   ├── authController.js      ← Register, OTP verify, Login
│   │   └── careerController.js    ← AI plan generation & retrieval
│   ├── middleware/
│   │   └── auth.js                ← JWT authentication middleware
│   ├── models/
│   │   └── User.js                ← MongoDB User + CareerPlan schema
│   ├── routes/
│   │   ├── auth.js                ← /api/auth/*
│   │   └── career.js              ← /api/career/*
│   ├── server.js                  ← Express server entry point
│   ├── .env                       ← Environment variables (never commit!)
│   └── package.json
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── context/
│   │   │   └── AuthContext.js     ← Global auth state
│   │   ├── pages/
│   │   │   ├── LandingPage.js     ← Home page
│   │   │   ├── RegisterPage.js    ← Sign up form
│   │   │   ├── VerifyOTPPage.js   ← OTP verification
│   │   │   ├── LoginPage.js       ← Login form
│   │   │   ├── DashboardPage.js   ← User dashboard
│   │   │   ├── CareerFormPage.js  ← Career selection wizard
│   │   │   └── ResultPage.js      ← AI generated plan display
│   │   ├── utils/
│   │   │   └── api.js             ← Axios instance with auth
│   │   ├── App.js                 ← Routes and providers
│   │   ├── index.js               ← Entry point
│   │   └── index.css              ← Global styles
│   ├── .env                       ← Frontend environment variables
│   └── package.json
│
└── README.md

⚙️ Environment Variables
Backend .env
envPORT=5000
NODE_ENV=development

# MongoDB (local)
MONGO_URI=mongodb://localhost:27017/ai_career_guidance

# JWT
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRES_IN=7d

# Groq AI API (https://console.groq.com)
GROQ_API_KEY=gsk_your_groq_api_key_here

# Gmail for OTP emails
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_16_char_gmail_app_password

# Frontend URL
FRONTEND_URL=http://localhost:3000
Frontend .env
envREACT_APP_API_URL=http://localhost:5000/api

🚀 Getting Started
Prerequisites

Node.js v18 or higher
MongoDB installed locally
Groq API key (free at https://console.groq.com)
Gmail account with App Password enabled

1. Clone the repository
bashgit clone https://github.com/yourusername/ai-career-guidance.git
cd ai-career-guidance
2. Set up MongoDB
Start MongoDB on your machine:
bash# Windows
"C:\Program Files\MongoDB\Server\8.0\bin\mongod.exe" --dbpath "C:\data\db"
3. Set up Backend
bashcd backend
npm install
cp .env.example .env
# Fill in your values in .env file
npm run dev
You should see:
✅ MongoDB connected
🚀 Server running on port 5000
4. Set up Frontend
bashcd frontend
npm install
cp .env.example .env
# Fill in your values in .env file
npm start
Browser will open at http://localhost:3000

📡 API Endpoints
Authentication
MethodEndpointDescriptionPOST/api/auth/registerRegister new user + send OTPPOST/api/auth/verify-otpVerify OTP → get JWT tokenPOST/api/auth/loginLogin → get JWT tokenGET/api/auth/profileGet current user profile
Career Plans
MethodEndpointAuthDescriptionPOST/api/career/generate✅ JWTGenerate AI career planGET/api/career/my-plans✅ JWTGet all user's plansGET/api/career/my-plans/:id✅ JWTGet single plan by ID

🗄️ Database Schema
Users Collection
json{
  "_id": "ObjectId",
  "name": "Student Name",
  "email": "student@example.com",
  "password": "<bcrypt hashed>",
  "isVerified": true,
  "otp": {
    "code": "123456",
    "expiresAt": "2024-01-01T00:10:00Z"
  },
  "careerPlans": [
    {
      "_id": "ObjectId",
      "degree": "B.Tech",
      "career": "Full Stack Development",
      "timeAvailable": "6 Months",
      "plan": "CAREER OVERVIEW...",
      "notes": "CHAPTER 1...",
      "interviewQuestions": "Q1: What is...\nA1: ...",
      "projects": "PROJECT 1...",
      "generatedAt": "2024-01-01T00:00:00Z"
    }
  ],
  "lastLogin": "2024-01-01T00:00:00Z",
  "createdAt": "2024-01-01T00:00:00Z"
}

🎯 How to Use

Register — Sign up with your email and verify with OTP
Login — Log in to your account
Choose Career — Select your degree, target career, and available time
Generate Plan — AI generates your personalised career roadmap
Study — Follow the roadmap, read notes, practice interview questions
Build Projects — Complete the suggested projects for your portfolio
Watch Videos — Learn from recommended YouTube videos


🔒 Security Features

Passwords hashed with bcryptjs (12 salt rounds)
JWT tokens expire in 7 days
OTP codes expire in 10 minutes
CORS restricted to frontend URL only
Protected routes require valid JWT token
Environment variables never committed to git


📱 Pages Overview
PageRouteDescriptionLanding/Home page with featuresRegister/registerCreate new accountVerify OTP/verify-otpEmail verificationLogin/loginSign inDashboard/dashboardView all career plansCareer Form/career-formCreate new career planResult/result/:idView generated plan

🌐 Deployment
Backend → Render or Railway

Push to GitHub
Connect to Render/Railway
Add environment variables in dashboard
Set start command: node server.js

Frontend → Vercel or Netlify

Push frontend folder to GitHub
Import to Vercel/Netlify
Set environment variable:

   REACT_APP_API_URL=https://your-backend-url.com/api

Deploy!


🤝 Contributing

Fork the repository
Create your feature branch: git checkout -b feature/amazing-feature
Commit your changes: git commit -m 'Add amazing feature'
Push to the branch: git push origin feature/amazing-feature
Open a Pull Request


📄 License
This project is licensed under the MIT License.

👩‍💻 Developer
Built with ❤️ by Kuna Poojitha

🎓 Degree: B.Tech
💼 Project: AI Career Guidance System
🛠️ Stack: React + Node.js + MongoDB + Groq AI


🙏 Acknowledgements

Groq — Free and fast AI API
MongoDB — Database
Nodemailer — Email service
freeCodeCamp — Learning resources