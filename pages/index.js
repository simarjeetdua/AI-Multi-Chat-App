import { useRouter } from "next/router";

export default function Home() {
  const router = useRouter();

  return (
    <div className="auth-container">
      <h1>🤖 Welcome to Multi-AI Chatbot</h1>
      <p>Chat with OpenAI, Gemini, and Claude in one place.</p>
      <div style={{ marginTop: "20px" }}>
        <button onClick={() => router.push("/login")} style={{ marginRight: "10px" }}>
          Login
        </button>
        <button onClick={() => router.push("/signup")}>Signup</button>
      </div>
    </div>
  );
}
