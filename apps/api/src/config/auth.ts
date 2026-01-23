/**
 * Authentication Configuration
 * Handles JWT, session, and OAuth settings
 */

export const authConfig = {
	// JWT Configuration
	jwt: {
		secret:
			process.env.AUTH_SECRET ||
			"development-secret-change-in-production",
		expiresIn: "7d",
	},

	// Session Configuration
	session: {
		secret:
			process.env.AUTH_SECRET ||
			"development-secret-change-in-production",
		name: "hackscore.sid",
		maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
		secure: process.env.NODE_ENV === "production", // HTTPS only in production
		httpOnly: true,
		sameSite: "lax" as const,
	},

	// OAuth Providers
	google: {
		clientID: process.env.GOOGLE_CLIENT_ID || "",
		clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
		callbackURL: `${process.env.BASE_URL || "http://localhost:4000"}/api/auth/google/callback`,
	},

	// GitHub OAuth (optional)
	github: {
		clientID: process.env.GITHUB_CLIENT_ID || "",
		clientSecret: process.env.GITHUB_CLIENT_SECRET || "",
		callbackURL: `${process.env.BASE_URL || "http://localhost:4000"}/api/auth/github/callback`,
	},
};
