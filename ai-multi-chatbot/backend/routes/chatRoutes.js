import express from "express";
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();
const router = express.Router();

/**
 * Map each AI option (OpenAI / Gemini / Claude) to a specific provider
 * supported by Eden AI.
 * You can change "provider" to any available one in Eden docs.
 */
const models = {
  openai: { provider: "openai", model: "gpt-3.5-turbo" },
  gemini: { provider: "google", model: "gemini-pro" },
  claude: { provider: "anthropic", model: "claude-instant-1" },
};

// === Generate AI Reply using Eden AI ===
async function generateAIReply(prompt, aiChoice) {
  const { provider, model } = models[aiChoice] || models.openai;

  try {
    const response = await axios.post(
      "https://api.edenai.run/v2/text/generation",
      {
        providers: [provider],
        text: prompt,
        temperature: 0.6,
        max_tokens: 150,
        model: model,
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.EDEN_API_KEY}`,
        },
      }
    );

    // Eden returns results like: response.data[provider].generated_text
    const data = response.data[provider];
    if (data && data.generated_text) {
      return data.generated_text.trim();
    } else {
      console.log("⚠️ Unexpected Eden response:", response.data);
      return "🤖 (AI could not generate a reply, try again.)";
    }
  } catch (err) {
    console.error("🔥 Eden AI Error:", err.response?.data || err.message);
    return "⚠️ Error: AI service is currently unavailable.";
  }
}

// === Route: POST /api/chat/ask ===
router.post("/ask", async (req, res) => {
  const { prompt, ai } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: "Prompt is required" });
  }

  try {
    console.log(`💬 [${ai.toUpperCase()}] Generating reply using Eden AI...`);
    const reply = await generateAIReply(prompt, ai);
    res.json({ reply });
  } catch (err) {
    console.error("🔥 Chat Route Error:", err.message);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
