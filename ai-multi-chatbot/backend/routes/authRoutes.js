import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/user.js"; // Capital U

const router = express.Router();

// ✅ Signup
router.post("/signup", async (req, res) => {
  const { name, email, password } = req.body;
  try {
    console.log("📩 Signup request:", req.body);

    if (!name || !email || !password)
      return res.status(400).json({ message: "All fields are required" });

    const existing = await User.findOne({ email });
    if (existing)
      return res.status(400).json({ message: "User already exists" });

    const hashed = await bcrypt.hash(password, 10);
    const newUser = await User.create({ name, email, password: hashed });

    console.log("✅ User created:", newUser.email);
    res.status(201).json({ message: "Signup successful!" });
  } catch (err) {
    console.error("🔥 Signup error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// ✅ Login
router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user)
      return res.status(400).json({ message: "User not found" });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid)
      return res.status(400).json({ message: "Invalid credentials" });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "1d" });

    res.status(200).json({ message: "Login successful!", token, user });
  } catch (err) {
    console.error("🔥 Login error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

export default router;
