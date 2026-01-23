/**
 * Chat Session Routes
 * Handles chat session creation, retrieval, and management
 */

import {
	Router,
	type Request,
	type Response,
	type Router as ExpressRouter,
} from "express";
import { requireAuth } from "../middleware/auth.js";
import * as db from "../services/database.js";
import { assembleSubmissionContext } from "../agents/submission-utils.js";
const router: ExpressRouter = Router();

// ============================================
// MIDDLEWARE
// ============================================

// All chat routes require authentication
router.use(requireAuth);

// ============================================
// CHAT SESSION ENDPOINTS
// ============================================

/**
 * @swagger
 * /api/chat:
 *   post:
 *     summary: Create a new chat session
 *     description: Creates a new evaluation chat session for the authenticated user
 *     tags: [Chat Sessions]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *             properties:
 *               title:
 *                 type: string
 *                 minLength: 1
 *                 example: "AI-Powered Recipe Generator"
 *     responses:
 *       201:
 *         description: Chat session created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ChatSession'
 *       400:
 *         description: Invalid request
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
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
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

		const { title } = req.body;

		// Validate title
		if (!title || typeof title !== "string" || title.trim().length === 0) {
			return res.status(400).json({
				error: "Bad Request",
				message: "Title is required and must be a non-empty string",
				statusCode: 400,
			});
		}

		// Create chat session
		const chatSession = await db.createChatSession({
			userId: req.user.id,
			title: title.trim(),
		});

		res.status(201).json(chatSession);
	} catch (error) {
		console.error("Error creating chat session:", error);
		res.status(500).json({
			error: "Internal Server Error",
			message: "Failed to create chat session",
			statusCode: 500,
		});
	}
});

/**
 * @swagger
 * /api/chat:
 *   get:
 *     summary: List all chat sessions
 *     description: Retrieves all chat sessions for the authenticated user
 *     tags: [Chat Sessions]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: List of chat sessions
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/ChatSession'
 *       401:
 *         description: Not authenticated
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
router.get("/", async (req: Request, res: Response) => {
	try {
		if (!req.user) {
			return res.status(401).json({
				error: "Unauthorized",
				message: "User not authenticated",
				statusCode: 401,
			});
		}

		const chatSessions = await db.findChatSessionsByUserId(req.user.id);

		res.json(chatSessions);
	} catch (error) {
		console.error("Error fetching chat sessions:", error);
		res.status(500).json({
			error: "Internal Server Error",
			message: "Failed to fetch chat sessions",
			statusCode: 500,
		});
	}
});

/**
 * @swagger
 * /api/chat/{id}:
 *   get:
 *     summary: Get chat session details
 *     description: Retrieves a specific chat session with all messages and uploaded files
 *     tags: [Chat Sessions]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Chat session ID
 *     responses:
 *       200:
 *         description: Chat session with messages and files
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ChatSession'
 *                 - type: object
 *                   properties:
 *                     messages:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Message'
 *                     files:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/UploadedFile'
 *       401:
 *         description: Not authenticated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Chat session not found or no access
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
router.get("/:id", async (req: Request, res: Response) => {
	try {
		if (!req.user) {
			return res.status(401).json({
				error: "Unauthorized",
				message: "User not authenticated",
				statusCode: 401,
			});
		}

		const id = req.params.id as string;

		// Verify ownership
		const ownsSession = await db.userOwnsChatSession(req.user.id, id);
		if (!ownsSession) {
			return res.status(404).json({
				error: "Not Found",
				message: "Chat session not found or you do not have access",
				statusCode: 404,
			});
		}

		// Get chat session with all related data
		const chatSession = await db.getChatSessionWithRelations(id);

		if (!chatSession) {
			return res.status(404).json({
				error: "Not Found",
				message: "Chat session not found",
				statusCode: 404,
			});
		}

		res.json(chatSession);
	} catch (error) {
		console.error("Error fetching chat session:", error);
		res.status(500).json({
			error: "Internal Server Error",
			message: "Failed to fetch chat session",
			statusCode: 500,
		});
	}
});

/**
 * @swagger
 * /api/chat/{id}:
 *   delete:
 *     summary: Delete a chat session
 *     description: Deletes a chat session and all related messages and files
 *     tags: [Chat Sessions]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Chat session ID
 *     responses:
 *       204:
 *         description: Chat session deleted successfully
 *       401:
 *         description: Not authenticated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Chat session not found or no access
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
router.delete("/:id", async (req: Request, res: Response) => {
	try {
		if (!req.user) {
			return res.status(401).json({
				error: "Unauthorized",
				message: "User not authenticated",
				statusCode: 401,
			});
		}

		const id = req.params.id as string;

		// Verify ownership
		const ownsSession = await db.userOwnsChatSession(req.user.id, id);
		if (!ownsSession) {
			return res.status(404).json({
				error: "Not Found",
				message: "Chat session not found or you do not have access",
				statusCode: 404,
			});
		}

		// Delete chat session (cascading delete will handle messages and files)
		await db.deleteChatSession(id);

		res.status(204).send();
	} catch (error) {
		console.error("Error deleting chat session:", error);
		res.status(500).json({
			error: "Internal Server Error",
			message: "Failed to delete chat session",
			statusCode: 500,
		});
	}
});

/**
 * @swagger
 * /api/chat/{id}/messages:
 *   post:
 *     summary: Add a message to chat session
 *     description: Creates a new message in the chat session
 *     tags: [Chat Sessions]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Chat session ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - role
 *               - subtype
 *               - content
 *             properties:
 *               role:
 *                 type: string
 *                 enum: [user, agent]
 *                 example: user
 *               subtype:
 *                 type: string
 *                 enum: [submission, rubric_score, final_verdict, system]
 *                 example: submission
 *               content:
 *                 type: object
 *                 description: Message content as JSON
 *     responses:
 *       201:
 *         description: Message created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Message'
 *       400:
 *         description: Invalid request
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
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post("/:id/messages", async (req: Request, res: Response) => {
	try {
		if (!req.user) {
			return res.status(401).json({
				error: "Unauthorized",
				message: "User not authenticated",
				statusCode: 401,
			});
		}

		const chatSessionId = req.params.id as string;
		const { role, subtype, content } = req.body;

		// Validate input
		if (!role || !subtype || !content) {
			return res.status(400).json({
				error: "Bad Request",
				message: "role, subtype, and content are required",
				statusCode: 400,
			});
		}

		// Verify ownership
		const ownsSession = await db.userOwnsChatSession(
			req.user.id,
			chatSessionId,
		);
		if (!ownsSession) {
			return res.status(403).json({
				error: "Forbidden",
				message: "You do not have access to this chat session",
				statusCode: 403,
			});
		}

		// Create message
		const message = await db.createMessage({
			chatSessionId,
			role,
			subtype,
			content,
		});

		res.status(201).json(message);
	} catch (error) {
		console.error("Error creating message:", error);
		res.status(500).json({
			error: "Internal Server Error",
			message: "Failed to create message",
			statusCode: 500,
		});
	}
});

/**
 * @swagger
 * /api/chat/{id}/submission:
 *   post:
 *     summary: Create submission with file integration
 *     description: Creates a submission message with automatic integration of uploaded files
 *     tags: [Chat Sessions]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Chat session ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - descriptionText
 *             properties:
 *               descriptionText:
 *                 type: string
 *                 minLength: 1
 *                 example: "An AI-powered recipe generator that creates personalized meal plans"
 *               readmeText:
 *                 type: string
 *                 example: "# Recipe Generator\n\nBuilt with React and TensorFlow"
 *               codeSnippetsText:
 *                 type: string
 *                 example: "const generateRecipe = async (ingredients) => {...}"
 *     responses:
 *       201:
 *         description: Submission created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   $ref: '#/components/schemas/Message'
 *                 submissionContext:
 *                   $ref: '#/components/schemas/SubmissionContext'
 *       400:
 *         description: Invalid request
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
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post("/:id/submission", async (req: Request, res: Response) => {
	try {
		if (!req.user) {
			return res.status(401).json({
				error: "Unauthorized",
				message: "User not authenticated",
				statusCode: 401,
			});
		}

		const chatSessionId = req.params.id as string;
		const { descriptionText, readmeText, codeSnippetsText } = req.body;

		// Validate required field
		if (!descriptionText || descriptionText.trim().length === 0) {
			return res.status(400).json({
				error: "Bad Request",
				message: "descriptionText is required",
				statusCode: 400,
			});
		}

		// Verify ownership
		const ownsSession = await db.userOwnsChatSession(
			req.user.id,
			chatSessionId,
		);
		if (!ownsSession) {
			return res.status(403).json({
				error: "Forbidden",
				message: "You do not have access to this chat session",
				statusCode: 403,
			});
		}

		// Get uploaded files for this session
		const uploadedFiles = await db.findFilesByChatSessionId(chatSessionId);

		// Assemble submission context
		const submissionContext = assembleSubmissionContext(
			descriptionText,
			readmeText,
			codeSnippetsText,
			uploadedFiles,
		);

		// Create submission message
		const message = await db.createMessage({
			chatSessionId,
			role: "user",
			subtype: "submission",
			content: submissionContext as unknown as Record<string, unknown>,
		});

		res.status(201).json({
			message,
			uploadedFilesCount: uploadedFiles.length,
		});
	} catch (error) {
		console.error("Error creating submission:", error);
		res.status(500).json({
			error: "Internal Server Error",
			message: "Failed to create submission",
			statusCode: 500,
		});
	}
});

export default router;
