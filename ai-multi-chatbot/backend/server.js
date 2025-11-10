import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import path from "path";
import { fileURLToPath } from "url";

// ✅ Resolve current file paths
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ✅ Load environment variables explicitly from backend/.env
dotenv.config({ path: path.join(__dirname, ".env") });

// ✅ Debug log to confirm env is loading
console.log("🔍 Loaded MONGO_URI:", process.env.MONGO_URI ? "✅ Found" : "❌ Missing");

// ✅ Connect to MongoDB
if (!process.env.MONGO_URI) {
  console.error("❌ MONGO_URI not found in .env file!");
  process.exit(1);
}

connectDB();

const app = express();
app.use(express.json());
app.use(cors());

// ✅ API routes
app.use("/api/auth", authRoutes);
app.use("/api/chat", chatRoutes);

// ✅ Serve built Next.js frontend
const frontendPath = path.join(__dirname, "../.next");
app.use(express.static(frontendPath));

// ✅ Express 5-safe catch-all route
app.use((req, res, next) => {
  if (req.originalUrl.startsWith("/api")) return next();
  res.sendFile(path.join(frontendPath, "server", "app.html"), (err) => {
    if (err) {
      console.error("❌ Frontend file not found:", err.message);
      res.status(404).send("Frontend not found");
    }
  });
});

// ✅ Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
