import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";

// ✅ Properly resolve paths for ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ✅ Load .env file
dotenv.config({ path: path.join(__dirname, ".env") });

// ✅ Check for MongoDB URI
console.log("🔍 Checking MONGO_URI:", process.env.MONGO_URI ? "✅ Found" : "❌ Missing");
console.log("🔑 Loaded OPENROUTER_API_KEY:", process.env.OPENROUTER_API_KEY ? "✅ Found" : "❌ Missing");

if (!process.env.MONGO_URI) {
  console.error("❌ MONGO_URI missing in .env file!");
  process.exit(1);
}

// ✅ Connect to MongoDB
await connectDB();

// ✅ Initialize Express app
const app = express();
app.use(express.json());
app.use(cors());

// ✅ Setup API routes
app.use("/api/auth", authRoutes);
app.use("/api/chat", chatRoutes);

// ✅ Serve frontend (Next.js build)
const frontendPath = path.join(__dirname, "../.next");
app.use(express.static(frontendPath));

// ✅ Catch-all route for client-side navigation
app.use((req, res, next) => {
  if (req.originalUrl.startsWith("/api")) return next();
  res.sendFile(path.join(frontendPath, "server", "app.html"), (err) => {
    if (err) {
      console.error("❌ Could not load frontend:", err.message);
      res.status(404).send("Frontend not found");
    }
  });
});

// ✅ Start the server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
