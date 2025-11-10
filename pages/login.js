import { useState } from "react";
import axios from "axios";
import { useRouter } from "next/router";
// import "../styles/auth.css"; // ✅ new animated neon CSS

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post("http://localhost:5000/api/auth/login", form);
      localStorage.setItem("token", res.data.token);
      router.push("/chat");
    } catch (err) {
      alert("⚠️ Login failed! Check your email or password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-box">
        <div className="glow-circle"></div>
        <h1 className="auth-title">🔐 Login</h1>
        <p className="subtitle">Welcome back to your AI world!</p>

        <form onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder="Email"
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
          <input
            type="password"
            placeholder="Password"
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />
          <button type="submit" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="switch-text">
          Don’t have an account?{" "}
          <span onClick={() => router.push("/signup")}>Sign up</span>
        </p>
      </div>
    </div>
  );
}
