/**
 * Evaluation Routes
 * Handles project evaluation with SSE streaming
 */

import {
	Router,
	type Request,
	type Response,
	type Router as ExpressRouter,
} from "express";
import { requireAuth } from "../middleware/auth.js";
import * as db from "../services/database.js";
import type { SubmissionContext, SSEEvent } from "@hackscore/shared";
import { runEvaluation } from "../agents/evaluation-graph.js";

const router: ExpressRouter = Router();

// ============================================
// MIDDLEWARE
// ============================================

// All evaluate routes require authentication
router.use(requireAuth);

// ============================================
// EVALUATION ENDPOINTS
// ============================================

/**
 * @swagger
 * /api/evaluate/stream:
 *   get:
 *     summary: Stream evaluation results (SSE)
 *     description: Starts an AI evaluation and streams results in real-time using Server-Sent Events. The chat session must have a submission message before calling this endpoint.
 *     tags: [Evaluation]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: query
 *         name: chatSessionId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the chat session to evaluate
 *     responses:
 *       200:
 *         description: SSE stream of evaluation events
 *         content:
 *           text/event-stream:
 *             schema:
 *               type: object
 *               oneOf:
 *                 - type: object
 *                   properties:
 *                     type:
 *                       type: string
 *                       enum: [connected, analysis_started]
 *                 - $ref: '#/components/schemas/CategoryScore'
 *                 - type: object
 *                   properties:
 *                     type:
 *                       type: string
 *                       enum: [final_verdict]
 *                     finalScore:
 *                       type: number
 *                       example: 8.4
 *                     verdict:
 *                       type: string
 *                       example: "Strong Candidate"
 *                     summary:
 *                       type: string
 *                       example: "This project demonstrates strong innovation and technical depth."
 *                 - type: object
 *                   properties:
 *                     type:
 *                       type: string
 *                       enum: [evaluation_complete]
 *             examples:
 *               connected:
 *                 value: "data: {\"type\":\"connected\"}\n\n"
 *               analysis_started:
 *                 value: "data: {\"type\":\"analysis_started\"}\n\n"
 *               category_score:
 *                 value: "data: {\"type\":\"category_score\",\"category\":\"Innovation\",\"score\":8,\"reasoning\":\"Strong originality\"}\n\n"
 *               final_verdict:
 *                 value: "data: {\"type\":\"final_verdict\",\"finalScore\":8.4,\"verdict\":\"Strong Candidate\",\"summary\":\"Excellent project\"}\n\n"
 *       400:
 *         description: Invalid request or no submission found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Not authenticated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: No access to this chat session
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Chat session not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Server error during evaluation
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get("/stream", async (req: Request, res: Response) => {
	try {
		if (!req.user) {
			return res.status(401).json({
				error: "Unauthorized",
				message: "User not authenticated",
				statusCode: 401,
			});
		}

		// Get chat session ID from query
		const { chatSessionId } = req.query;
		if (!chatSessionId || typeof chatSessionId !== "string") {
			return res.status(400).json({
				error: "Bad Request",
				message: "chatSessionId is required",
				statusCode: 400,
			});
		}

		// Verify chat session exists and belongs to user
		const chatSession = await db.findChatSessionById(chatSessionId);
		if (!chatSession) {
			return res.status(404).json({
				error: "Not Found",
				message: "Chat session not found",
				statusCode: 404,
			});
		}

		if (chatSession.userId !== req.user.id) {
			return res.status(403).json({
				error: "Forbidden",
				message: "You do not have access to this chat session",
				statusCode: 403,
			});
		}

		// Get the submission context from the latest user message
		const messages = await db.findMessagesByChatSessionId(chatSessionId);
		const submissionMessage = messages.find(
			(m) => m.role === "user" && m.subtype === "submission",
		);

		if (!submissionMessage) {
			return res.status(400).json({
				error: "Bad Request",
				message: "No submission found in chat session",
				statusCode: 400,
			});
		}

		const submissionContext =
			submissionMessage.content as unknown as SubmissionContext;

		// Set up SSE headers
		res.setHeader("Content-Type", "text/event-stream");
		res.setHeader("Cache-Control", "no-cache");
		res.setHeader("Connection", "keep-alive");
		res.setHeader("X-Accel-Buffering", "no"); // Disable nginx buffering

		// Send initial connection message
		res.write(`data: ${JSON.stringify({ type: "connected" })}\n\n`);

		// Helper function to send SSE events
		const sendEvent = async (event: SSEEvent) => {
			// Persist message to database first
			let messageSubtype: "system" | "rubric_score" | "final_verdict" =
				"system";
			let messageContent: Record<string, unknown> = {};

			if (event.type === "category_score") {
				messageSubtype = "rubric_score";
				messageContent = {
					category: event.category,
					score: event.score,
					reasoning: event.reasoning,
				};
			} else if (event.type === "final_verdict") {
				messageSubtype = "final_verdict";
				messageContent = {
					finalScore: event.finalScore,
					verdict: event.verdict,
					summary: event.summary,
				};
			} else {
				messageContent = { type: event.type };
			}

			// Save to database
			await db.createMessage({
				chatSessionId,
				role: "agent",
				subtype: messageSubtype,
				content: messageContent,
			});

			// Stream to client
			res.write(`data: ${JSON.stringify(event)}\n\n`);
		};

		try {
			// Send analysis started event
			await sendEvent({ type: "analysis_started" });

			// Run evaluation
			const result = await runEvaluation(submissionContext);

			// Stream category scores
			if (result.categoryScores) {
				for (const score of result.categoryScores) {
					await sendEvent({
						type: "category_score",
						category: score.category,
						score: score.score,
						reasoning: score.reasoning,
					});
				}
			}

			// Stream final verdict
			if (
				result.finalScore !== undefined &&
				result.verdict &&
				result.finalSummary
			) {
				await sendEvent({
					type: "final_verdict",
					finalScore: result.finalScore,
					verdict: result.verdict,
					summary: result.finalSummary,
				});

				// Update chat session
				await db.completeChatSession(
					chatSessionId,
					result.finalScore,
					result.verdict,
				);
			}

			// Send completion event
			await sendEvent({ type: "evaluation_complete" });

			// Close connection
			res.end();
		} catch (error) {
			console.error("Error during evaluation:", error);

			// Send error event
			res.write(
				`data: ${JSON.stringify({ type: "error", message: "Evaluation failed" })}\n\n`,
			);
			res.end();
		}
	} catch (error) {
		console.error("Error setting up SSE stream:", error);

		// If headers not sent yet, send error response
		if (!res.headersSent) {
			res.status(500).json({
				error: "Internal Server Error",
				message: "Failed to set up evaluation stream",
				statusCode: 500,
			});
		} else {
			res.end();
		}
	}
});

/**
 * POST /api/evaluate
 * Create evaluation request (non-streaming fallback)
 */
router.post("/", async (req: Request, res: Response) => {
	try {
		if (!req.user) {
			return res.status(401).json({
				error: "Unauthorized",
				message: "User not authenticated",
				statusCode: 401,
			});
		}

		const { chatSessionId, submission } = req.body;

		// Validate input
		if (!chatSessionId || !submission) {
			return res.status(400).json({
				error: "Bad Request",
				message: "chatSessionId and submission are required",
				statusCode: 400,
			});
		}

		// Verify chat session
		const chatSession = await db.findChatSessionById(chatSessionId);
		if (!chatSession || chatSession.userId !== req.user.id) {
			return res.status(403).json({
				error: "Forbidden",
				message: "Invalid chat session",
				statusCode: 403,
			});
		}

		// Save submission message
		await db.createMessage({
			chatSessionId,
			role: "user",
			subtype: "submission",
			content: submission,
		});

		// Run evaluation
		const result = await runEvaluation(submission);

		// Save results
		if (result.categoryScores) {
			for (const score of result.categoryScores) {
				await db.createMessage({
					chatSessionId,
					role: "agent",
					subtype: "rubric_score",
					content: {
						category: score.category,
						score: score.score,
						reasoning: score.reasoning,
					},
				});
			}
		}

		if (
			result.finalScore !== undefined &&
			result.verdict &&
			result.finalSummary
		) {
			await db.createMessage({
				chatSessionId,
				role: "agent",
				subtype: "final_verdict",
				content: {
					finalScore: result.finalScore,
					verdict: result.verdict,
					summary: result.finalSummary,
				},
			});

			await db.completeChatSession(
				chatSessionId,
				result.finalScore,
				result.verdict,
			);
		}

		res.json({ success: true, result });
	} catch (error) {
		console.error("Error during evaluation:", error);
		res.status(500).json({
			error: "Internal Server Error",
			message: "Failed to complete evaluation",
			statusCode: 500,
		});
	}
});

export default router;
