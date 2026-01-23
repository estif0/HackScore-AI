/**
 * Authentication Middleware
 * Protects routes and extracts user from session
 */

import type { Request, Response, NextFunction } from "express";
import type { User } from "@hackscore/shared";

// Extend Express Request type to include user
declare global {
	namespace Express {
		interface User {
			id: string;
			email: string;
			authProvider: string;
			createdAt: Date;
		}
	}
}

/**
 * Middleware to require authentication
 * Returns 401 if user is not authenticated
 */
export function requireAuth(
	req: Request,
	res: Response,
	next: NextFunction,
): void {
	if (req.isAuthenticated()) {
		return next();
	}

	res.status(401).json({
		error: "Unauthorized",
		message: "You must be logged in to access this resource",
		statusCode: 401,
	});
}

/**
 * Middleware to attach user if authenticated (optional auth)
 * Does not block the request if user is not authenticated
 */
export function attachUser(
	req: Request,
	res: Response,
	next: NextFunction,
): void {
	// User is already attached by Passport if authenticated
	next();
}

/**
 * Get current user from request
 */
export function getCurrentUser(req: Request): User | null {
	return req.user || null;
}
