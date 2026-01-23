/**
 * Passport Authentication Strategies
 * Configures Google OAuth and local authentication
 */

import "dotenv/config";
import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { authConfig } from "../config/auth.js";
import { prisma } from "../lib/prisma.js";
import type { User } from "@hackscore/shared";

// Serialize user to session
passport.serializeUser((user: Express.User, done) => {
	done(null, (user as User).id);
});

// Deserialize user from session
passport.deserializeUser(async (id: string, done) => {
	try {
		const user = await prisma.user.findUnique({
			where: { id },
		});
		done(null, user);
	} catch (error) {
		done(error, null);
	}
});

// Google OAuth Strategy
if (authConfig.google.clientID && authConfig.google.clientSecret) {
	passport.use(
		new GoogleStrategy(
			{
				clientID: authConfig.google.clientID,
				clientSecret: authConfig.google.clientSecret,
				callbackURL: authConfig.google.callbackURL,
			},
			async (accessToken, refreshToken, profile, done) => {
				try {
					// Extract email from profile
					const email = profile.emails?.[0]?.value;
					if (!email) {
						return done(
							new Error("No email found in Google profile"),
							undefined,
						);
					}

					// Find or create user
					let user = await prisma.user.findUnique({
						where: { email },
					});

					if (!user) {
						user = await prisma.user.create({
							data: {
								email,
								authProvider: "google",
							},
						});
					}

					return done(null, user);
				} catch (error) {
					return done(error as Error, undefined);
				}
			},
		),
	);
} else {
	console.warn(
		"⚠️  Google OAuth strategy not registered - missing credentials",
	);
}

export default passport;
