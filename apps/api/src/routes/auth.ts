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
 * @swagger
 * /api/auth/session:
 *   get:
 *     summary: Get current session
 *     description: Returns the currently authenticated user if session exists
 *     tags: [Authentication]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Session information
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 user:
 *                   oneOf:
 *                     - $ref: '#/components/schemas/User'
 *                     - type: 'null'
 *             examples:
 *               authenticated:
 *                 value:
 *                   user:
 *                     id: "cm75g4h7b0000ux7n8b5e2k3l"
 *                     email: "user@example.com"
 *                     authProvider: "google"
 *                     createdAt: "2026-01-23T12:00:00.000Z"
 *               unauthenticated:
 *                 value:
 *                   user: null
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
 * @swagger
 * /api/auth/google:
 *   get:
 *     summary: Initiate Google OAuth login
 *     description: Redirects to Google OAuth consent screen
 *     tags: [Authentication]
 *     responses:
 *       302:
 *         description: Redirect to Google OAuth
 */
router.get(
	"/google",
	passport.authenticate("google", { scope: ["profile", "email"] }),
);

/**
 * @swagger
 * /api/auth/google/callback:
 *   get:
 *     summary: Google OAuth callback
 *     description: Handles Google OAuth callback after user authorization
 *     tags: [Authentication]
 *     parameters:
 *       - in: query
 *         name: code
 *         schema:
 *           type: string
 *         description: Authorization code from Google
 *     responses:
 *       302:
 *         description: Redirect to application dashboard
 *       401:
 *         description: Authentication failed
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
 * @swagger
 * /api/auth/magic-link:
 *   post:
 *     summary: Request magic link login
 *     description: Sends a magic link to user's email (simplified demo implementation - auto-logs in)
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: user@example.com
 *     responses:
 *       200:
 *         description: Magic link sent (or auto-logged in for demo)
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Magic link sent (auto-logged in for demo)"
 *                 user:
 *                   $ref: '#/components/schemas/User'
 *       400:
 *         description: Invalid request
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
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
 * @swagger
 * /api/auth/logout:
 *   post:
 *     summary: Logout user
 *     description: Destroys the user session and logs out
 *     tags: [Authentication]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Successfully logged out
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Logged out successfully"
 *       500:
 *         description: Server error during logout
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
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
