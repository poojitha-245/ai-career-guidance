require('dotenv').config();

fetch('https://api.groq.com/openai/v1/chat/completions', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer ' + process.env.GROQ_API_KEY,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    model: 'llama-3.3-70b-versatile',
    messages: [
      { role: 'system', content: 'You are an interview coach.' },
      { role: 'user', content: 'Write 3 interview questions for Full Stack Developer. Use EXACTLY this format:\n\nQ1: What is HTML?\nA1: HTML is the standard markup language.\nHOW TO PREPARE: Study basic HTML tags.\nFOLLOW UP: What is CSS?\n\nQ2: What is CSS?\nA2: CSS styles HTML elements.\nHOW TO PREPARE: Practice CSS selectors.\nFOLLOW UP: What is JavaScript?\n\nQ3: What is JavaScript?\nA3: JavaScript adds interactivity.\nHOW TO PREPARE: Practice JS basics.\nFOLLOW UP: What is Node.js?' }
    ],
    max_tokens: 800
  })
})
.then(r => r.json())
.then(d => {
  console.log("=== RAW RESPONSE ===");
  console.log(d.choices[0].message.content);
  console.log("=== END ===");
})
.catch(err => console.error("Error:", err));