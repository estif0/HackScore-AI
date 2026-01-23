/**
 * Authentication Routes
 * Handles login, logout, OAuth callbacks, and session management
 */

import { Router, type Router as ExpressRouter } from "express";
import passport from "../config/passport.js";
import { prisma } from "../lib/prisma.js";
import type { SessionResponse } from "@hackscore/shared";

const router: ExpressRouter = Router();

// ============================================
// SESSION ENDPOINT
// ============================================

/**
 * GET /api/auth/session
 * Returns the current user if authenticated
 */
router.get("/session", (req, res) => {
	const response: SessionResponse = {
		user: req.user || null,
	};
	res.json(response);
});

// ============================================
// GOOGLE OAUTH
// ============================================

/**
 * GET /api/auth/google
 * Initiates Google OAuth flow
 */
router.get(
	"/google",
	passport.authenticate("google", { scope: ["profile", "email"] }),
);

/**
 * GET /api/auth/google/callback
 * Handles Google OAuth callback
 */
router.get(
	"/google/callback",
	passport.authenticate("google", { failureRedirect: "/login" }),
	(req, res) => {
		// Successful authentication, redirect to dashboard
		res.redirect(process.env.BASE_URL || "http://localhost:3000");
	},
);

// ============================================
// EMAIL MAGIC LINK (Simplified)
// ============================================

/**
 * POST /api/auth/magic-link
 * Sends a magic link to the user's email
 * Note: This is a simplified implementation for MVP
 */
router.post("/magic-link", async (req, res) => {
	try {
		const { email } = req.body;

		if (!email || typeof email !== "string") {
			return res.status(400).json({
				error: "Bad Request",
				message: "Email is required",
				statusCode: 400,
			});
		}

		// Find or create user
		let user = await prisma.user.findUnique({
			where: { email },
		});

		if (!user) {
			user = await prisma.user.create({
				data: {
					email,
					authProvider: "email",
				},
			});
		}

		// TODO: In production, generate a secure token and send email
		// For MVP/demo, we'll just auto-login (NOT SECURE FOR PRODUCTION)
		req.login(user, (err) => {
			if (err) {
				return res.status(500).json({
					error: "Internal Server Error",
					message: "Failed to log in",
					statusCode: 500,
				});
			}

			res.json({
				message: "Magic link sent (auto-logged in for demo)",
				user,
			});
		});
	} catch (error) {
		console.error("Magic link error:", error);
		res.status(500).json({
			error: "Internal Server Error",
			message: "Failed to process magic link request",
			statusCode: 500,
		});
	}
});

// ============================================
// LOGOUT
// ============================================

/**
 * POST /api/auth/logout
 * Logs out the current user
 */
router.post("/logout", (req, res) => {
	req.logout((err) => {
		if (err) {
			return res.status(500).json({
				error: "Internal Server Error",
				message: "Failed to log out",
				statusCode: 500,
			});
		}

		req.session.destroy((err) => {
			if (err) {
				return res.status(500).json({
					error: "Internal Server Error",
					message: "Failed to destroy session",
					statusCode: 500,
				});
			}

			res.clearCookie("hackscore.sid");
			res.json({ message: "Logged out successfully" });
		});
	});
});

export default router;
