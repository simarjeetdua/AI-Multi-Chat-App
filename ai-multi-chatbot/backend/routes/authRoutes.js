import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/user.js";

const router = express.Router();

/**
 * ✅ SIGNUP ROUTE
 * Registers a new user if not already present
 */
router.post("/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    console.log("📩 Signup request:", req.body);

    // Validate input
    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields are required." });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      console.log("⚠️ User already exists:", email);
      return res.status(400).json({ message: "User already exists." });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const newUser = await User.create({
      name,
      email: email.toLowerCase(), // normalize email
      password: hashedPassword,
    });

    console.log("✅ User created successfully:", newUser.email);

    return res.status(201).json({
      message: "Signup successful! Please login to continue.",
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
      },
    });
  } catch (error) {
    console.error("🔥 Signup error:", error.message);
    return res.status(500).json({ error: "Internal server error." });
  }
});

/**
 * ✅ LOGIN ROUTE
 * Authenticates user and returns a JWT token
 */
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log("🔑 Login attempt:", email);

    // Validate input
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    // Check if user exists
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      console.log("❌ User not found:", email);
      return res.status(404).json({ message: "User not found." });
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      console.log("❌ Invalid password for:", email);
      return res.status(401).json({ message: "Invalid credentials." });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user._id, email: user.email },
      process.env.JWT_SECRET || "fallback_secret",
      { expiresIn: "1d" }
    );

    console.log("✅ Login successful:", user.email);

    return res.status(200).json({
      message: "Login successful!",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("🔥 Login error:", error.message);
    return res.status(500).json({ error: "Internal server error." });
  }
});

export default router;
