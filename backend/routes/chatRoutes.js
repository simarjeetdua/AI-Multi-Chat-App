import express from "express";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();
const router = express.Router();

// ✅ Initialize OpenAI client with OpenRouter base URL
const client = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY,
});

// ✅ Choose your free OpenRouter model
const MODEL = "kwaipilot/kat-coder-pro:free";

router.post("/ask", async (req, res) => {
  const { prompt } = req.body;

  if (!prompt || !prompt.trim()) {
    return res.status(400).json({ error: "Prompt is required." });
  }

  try {
    console.log("💬 Sending message to OpenRouter free model...");
    console.log("🔑 Key prefix:", process.env.OPENROUTER_API_KEY.slice(0, 10) + "...");

    const completion = await client.chat.completions.create({
      model: MODEL,
      messages: [{ role: "user", content: prompt }],
      extra_headers: {
        "HTTP-Referer": "https://openrouter.ai/", // or your deployed domain
        "X-Title": "AI Multi Chatbot (Free)",
      },
    });

    const aiResponse = completion.choices?.[0]?.message?.content || "🤖 No response.";
    console.log("✅ AI Reply:", aiResponse);

    res.json({ reply: aiResponse });
  } catch (err) {
    console.error("🔥 OpenRouter API Error:", err.response?.data || err.message);
    res.status(500).json({ error: "Failed to get AI response." });
  }
});

export default router;
