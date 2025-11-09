import { useState } from "react";
import axios from "axios";
// import "../styles/chat.css";

export default function Chat() {
  const [ai, setAi] = useState("openai");
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    const userMessage = { user: "You", text: prompt };
    setMessages((prev) => [...prev, userMessage]);
    setPrompt("");
    setLoading(true);

    try {
      const res = await axios.post("http://localhost:5000/api/chat/ask", {
        prompt,
        ai,
      });
      const aiMessage = { user: ai, text: res.data.reply };
      setMessages((prev) => [...prev, aiMessage]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { user: ai, text: "⚠️ Error: AI service unavailable." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chat-wrapper">
      <div className="chat-container">
        <header className="chat-header">
          <div className="logo-section">
            <div className="logo-glow"></div>
            <h2>Multi-AI Chatbot</h2>
          </div>

          <div className="ai-select">
            <button
              className={ai === "openai" ? "active" : ""}
              onClick={() => setAi("openai")}
            >
              OpenAI
            </button>
            <button
              className={ai === "gemini" ? "active" : ""}
              onClick={() => setAi("gemini")}
            >
              Gemini
            </button>
            <button
              className={ai === "claude" ? "active" : ""}
              onClick={() => setAi("claude")}
            >
              Claude
            </button>
          </div>
        </header>

        <div className="chat-box">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`message ${
                msg.user === "You" ? "user-msg" : "ai-msg"
              }`}
            >
              <div className="msg-bubble">
                <strong>{msg.user}: </strong>
                <span>{msg.text}</span>
              </div>
            </div>
          ))}

          {loading && (
            <div className="message ai-msg typing">
              <div className="msg-bubble typing-dots">
                <span>.</span>
                <span>.</span>
                <span>.</span>
              </div>
            </div>
          )}
        </div>

        <form className="chat-input" onSubmit={sendMessage}>
          <input
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={`Ask ${ai}...`}
          />
          <button type="submit">Send</button>
        </form>
      </div>
    </div>
  );
}
