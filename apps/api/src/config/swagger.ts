/**
 * Swagger/OpenAPI Configuration
 * Provides interactive API documentation
 */

import swaggerJsdoc from "swagger-jsdoc";
import type { Options } from "swagger-jsdoc";

const swaggerOptions: Options = {
	definition: {
		openapi: "3.0.0",
		info: {
			title: "HackScore-AI API",
			version: "1.0.0",
			description:
				"Real-Time AI Judging for Hackathon Pitches - RESTful API for evaluating hackathon projects using multi-agent AI system with structured rubric scoring",
			contact: {
				name: "HackScore-AI Team",
				url: "https://github.com/yourusername/hackscore-ai",
			},
			license: {
				name: "MIT",
				url: "https://opensource.org/licenses/MIT",
			},
		},
		servers: [
			{
				url: process.env.BASE_URL || "http://localhost:4000",
				description: "Development server",
			},
			{
				url: "https://api.hackscore.ai",
				description: "Production server",
			},
		],
		components: {
			securitySchemes: {
				cookieAuth: {
					type: "apiKey",
					in: "cookie",
					name: "hackscore.sid",
					description: "Session cookie authentication",
				},
			},
			schemas: {
				User: {
					type: "object",
					properties: {
						id: {
							type: "string",
							description: "Unique user identifier",
							example: "cm75g4h7b0000ux7n8b5e2k3l",
						},
						email: {
							type: "string",
							format: "email",
							description: "User email address",
							example: "user@example.com",
						},
						authProvider: {
							type: "string",
							description: "Authentication provider",
							enum: ["google", "email"],
							example: "google",
						},
						createdAt: {
							type: "string",
							format: "date-time",
							description: "Account creation timestamp",
						},
					},
				},
				ChatSession: {
					type: "object",
					properties: {
						id: {
							type: "string",
							description: "Unique chat session identifier",
							example: "cm75g4h7b0001ux7n8b5e2k3m",
						},
						userId: {
							type: "string",
							description: "Owner user ID",
						},
						title: {
							type: "string",
							description: "Chat session title",
							example: "AI-Powered Recipe Generator",
						},
						status: {
							type: "string",
							enum: ["evaluating", "completed"],
							description: "Evaluation status",
							example: "completed",
						},
						finalScore: {
							type: "number",
							nullable: true,
							description: "Final aggregated score (1-10)",
							example: 8.4,
						},
						verdict: {
							type: "string",
							nullable: true,
							description: "Final verdict",
							example: "Strong Candidate",
						},
						createdAt: {
							type: "string",
							format: "date-time",
						},
					},
				},
				Message: {
					type: "object",
					properties: {
						id: {
							type: "string",
							description: "Unique message identifier",
						},
						chatSessionId: {
							type: "string",
							description: "Parent chat session ID",
						},
						role: {
							type: "string",
							enum: ["user", "agent"],
							description: "Message sender role",
						},
						subtype: {
							type: "string",
							enum: [
								"submission",
								"rubric_score",
								"final_verdict",
								"system",
							],
							description: "Message subtype",
						},
						content: {
							type: "object",
							description: "Message content (JSON)",
						},
						createdAt: {
							type: "string",
							format: "date-time",
						},
					},
				},
				UploadedFile: {
					type: "object",
					properties: {
						id: {
							type: "string",
							description: "Unique file identifier",
						},
						chatSessionId: {
							type: "string",
							description: "Parent chat session ID",
						},
						filename: {
							type: "string",
							description: "Original filename",
							example: "README.md",
						},
						mimeType: {
							type: "string",
							description: "File MIME type",
							example: "text/markdown",
						},
						storageUrl: {
							type: "string",
							description: "File storage path",
						},
						extractedText: {
							type: "string",
							description: "Extracted text content",
						},
						createdAt: {
							type: "string",
							format: "date-time",
						},
					},
				},
				SubmissionContext: {
					type: "object",
					required: ["descriptionText"],
					properties: {
						descriptionText: {
							type: "string",
							description: "Main project description",
							example:
								"An AI-powered recipe generator that creates personalized meal plans based on dietary restrictions and available ingredients.",
						},
						readmeText: {
							type: "string",
							description: "README or additional documentation",
						},
						uploadedDocsText: {
							type: "array",
							items: {
								type: "string",
							},
							description:
								"Array of extracted text from uploaded files",
						},
						codeSnippetsText: {
							type: "string",
							description: "Optional code snippets",
						},
					},
				},
				CategoryScore: {
					type: "object",
					properties: {
						category: {
							type: "string",
							description: "Rubric category name",
							example: "Innovation",
						},
						score: {
							type: "number",
							minimum: 1,
							maximum: 10,
							description: "Category score (1-10)",
							example: 8,
						},
						reasoning: {
							type: "string",
							description: "2-3 sentence explanation",
							example:
								"The AI-powered recipe generation shows strong originality in combining dietary analysis with ingredient availability.",
						},
					},
				},
				Error: {
					type: "object",
					properties: {
						error: {
							type: "string",
							description: "Error type",
							example: "Bad Request",
						},
						message: {
							type: "string",
							description: "Human-readable error message",
							example: "Title is required",
						},
						statusCode: {
							type: "integer",
							description: "HTTP status code",
							example: 400,
						},
					},
				},
			},
		},
		tags: [
			{
				name: "Authentication",
				description: "User authentication and session management",
			},
			{
				name: "Chat Sessions",
				description: "Chat session creation and management",
			},
			{
				name: "Evaluation",
				description: "Project evaluation with AI judging agents",
			},
			{
				name: "File Upload",
				description: "File upload and processing",
			},
			{
				name: "Health",
				description: "Health check and system status",
			},
		],
	},
	// Paths to files containing OpenAPI definitions
	apis: [
		"./src/routes/*.ts",
		"./src/routes/*.js",
		"./src/index.ts",
		"./src/index.js",
	],
};

export const swaggerSpec = swaggerJsdoc(swaggerOptions);
