import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import pg from "pg";
import morgan from "morgan";
import passport from "./config/passport.js";
import { authConfig } from "./config/auth.js";
import authRoutes from "./routes/auth.js";
import chatRoutes from "./routes/chat.js";
import uploadRoutes from "./routes/upload.js";
import evaluateRoutes from "./routes/evaluate.js";

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// ============================================
// MIDDLEWARE SETUP
// ============================================

// Request logging
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

// CORS Configuration
app.use(
	cors({
		origin: process.env.FRONTEND_URL || "http://localhost:3000",
		credentials: true, // Allow cookies
	}),
);

// Body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session store setup
const PgSession = connectPgSimple(session);
const pgPool = new pg.Pool({
	connectionString: process.env.DATABASE_URL,
});

// Session middleware
app.use(
	session({
		store: new PgSession({
			pool: pgPool,
			tableName: "session",
			createTableIfMissing: true,
		}),
		secret: authConfig.session.secret,
		name: authConfig.session.name,
		resave: false,
		saveUninitialized: false,
		cookie: {
			maxAge: authConfig.session.maxAge,
			secure: authConfig.session.secure,
			httpOnly: authConfig.session.httpOnly,
			sameSite: authConfig.session.sameSite,
		},
	}),
);

// Passport initialization
app.use(passport.initialize());
app.use(passport.session());

// ============================================
// ROUTES
// ============================================

// Health check endpoint
app.get("/health", (_req, res) => {
	res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Basic API route
app.get("/", (_req, res) => {
	res.json({ message: "Welcome to the HackScore-AI API" });
});
app.get("/api", (_req, res) => {
	res.json({ message: "HackScore-AI API Server" });
});

// Authentication routes
app.use("/api/auth", authRoutes);

// Chat session routes
app.use("/api/chat", chatRoutes);

// File upload routes
app.use("/api/upload", uploadRoutes);

// Evaluation routes
app.use("/api/evaluate", evaluateRoutes);

// ============================================
// ERROR HANDLING
// ============================================

// 404 handler
app.use((_req, res) => {
	res.status(404).json({
		error: "Not Found",
		message: "The requested resource was not found",
		statusCode: 404,
	});
});

// Global error handler
app.use(
	(
		err: Error,
		_req: express.Request,
		res: express.Response,
		_next: express.NextFunction,
	) => {
		console.error("Error:", err);
		res.status(500).json({
			error: "Internal Server Error",
			message: err.message || "An unexpected error occurred",
			statusCode: 500,
		});
	},
);

// ============================================
// SERVER START
// ============================================

// Start server
app.listen(PORT, () => {
	console.log(`🚀 API Server running on http://localhost:${PORT}`);
	console.log(
		`📊 Database connected: ${process.env.DATABASE_URL?.split("@")[1]}`,
	);
	console.log(`🔐 Authentication enabled`);
});
