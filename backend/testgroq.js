require('dotenv').config();

console.log("GROQ KEY:", process.env.GROQ_API_KEY ? "Found ✅" : "NOT FOUND ❌");
console.log("MONGO URI:", process.env.MONGO_URI ? "Found ✅" : "NOT FOUND ❌");

async function testGroq() {
  try {
    console.log("\nTesting Groq API...");
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + process.env.GROQ_API_KEY,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "user", content: "Say hello in one sentence." }
        ],
        max_tokens: 50
      })
    });

    const data = await response.json();

    if (data.error) {
      console.log("❌ Groq Error:", data.error.message);
    } else {
      console.log("✅ Groq API working! Response:", data.choices[0].message.content);
    }
  } catch (err) {
    console.log("❌ Fetch error:", err.message);
  }
}

testGroq();