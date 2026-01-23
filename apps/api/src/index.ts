import express from "express";
import cors from "cors";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get("/health", (_req, res) => {
	res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Basic API route
app.get("/api", (_req, res) => {
	res.json({ message: "HackScore-AI API Server" });
});

// Start server
app.listen(PORT, () => {
	console.log(`🚀 API Server running on http://localhost:${PORT}`);
});
