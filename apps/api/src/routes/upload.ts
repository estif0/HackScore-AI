/**
 * File Upload Routes
 * Handles file uploads for chat sessions
 */

import {
	Router,
	type Request,
	type Response,
	type Router as ExpressRouter,
} from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { requireAuth } from "../middleware/auth.js";
import * as db from "../services/database.js";
import * as fileProcessing from "../services/file-processing.js";

const router: ExpressRouter = Router();

// ============================================
// MULTER CONFIGURATION
// ============================================

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) {
	fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure storage
const storage = multer.diskStorage({
	destination: (_req, _file, cb) => {
		cb(null, uploadsDir);
	},
	filename: (_req, file, cb) => {
		// Generate unique filename: timestamp-randomstring-originalname
		const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
		const ext = path.extname(file.originalname);
		const basename = path.basename(file.originalname, ext);
		cb(null, `${basename}-${uniqueSuffix}${ext}`);
	},
});

// File filter
const fileFilter = (
	_req: Request,
	file: Express.Multer.File,
	cb: multer.FileFilterCallback,
) => {
	// Check MIME type first
	if (fileProcessing.isSupportedMimeType(file.mimetype)) {
		cb(null, true);
		return;
	}

	// If MIME type check fails, check file extension (browsers send different MIME types)
	const ext = path.extname(file.originalname).toLowerCase();
	const allowedExtensions = [".txt", ".md", ".markdown", ".pdf"];

	if (allowedExtensions.includes(ext)) {
		cb(null, true);
	} else {
		cb(
			new Error(
				`Invalid file type. Only .txt, .md, and .pdf files are allowed.`,
			),
		);
	}
};

// Configure multer
const upload = multer({
	storage,
	fileFilter,
	limits: {
		fileSize: fileProcessing.FILE_LIMITS.MAX_FILE_SIZE,
		files: fileProcessing.FILE_LIMITS.MAX_FILES_PER_SESSION,
	},
});

// ============================================
// UPLOAD ENDPOINTS
// ============================================

/**
 * @swagger
 * /api/upload:
 *   post:
 *     summary: Upload files for evaluation
 *     description: Upload up to 3 files (.txt, .md, .pdf) for a chat session. Max 5MB per file.
 *     tags: [File Upload]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - chatSessionId
 *               - files
 *             properties:
 *               chatSessionId:
 *                 type: string
 *                 description: ID of the chat session
 *               files:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 minItems: 1
 *                 maxItems: 3
 *                 description: Files to upload (max 3)
 *     responses:
 *       201:
 *         description: Files uploaded successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "3 file(s) uploaded successfully"
 *                 files:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/UploadedFile'
 *       400:
 *         description: Invalid request or file limit exceeded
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
 *       404:
 *         description: Chat session not found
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
router.post(
	"/",
	requireAuth,
	upload.array("files", fileProcessing.FILE_LIMITS.MAX_FILES_PER_SESSION),
	async (req: Request, res: Response) => {
		try {
			if (!req.user) {
				return res.status(401).json({
					error: "Unauthorized",
					message: "User not authenticated",
					statusCode: 401,
				});
			}

			const { chatSessionId } = req.body;

			// Validate chatSessionId
			if (!chatSessionId || typeof chatSessionId !== "string") {
				// Clean up uploaded files
				if (req.files && Array.isArray(req.files)) {
					for (const file of req.files) {
						fs.unlinkSync(file.path);
					}
				}

				return res.status(400).json({
					error: "Bad Request",
					message: "chatSessionId is required",
					statusCode: 400,
				});
			}

			// Verify ownership
			const ownsSession = await db.userOwnsChatSession(
				req.user.id,
				chatSessionId,
			);
			if (!ownsSession) {
				// Clean up uploaded files
				if (req.files && Array.isArray(req.files)) {
					for (const file of req.files) {
						fs.unlinkSync(file.path);
					}
				}

				return res.status(404).json({
					error: "Not Found",
					message: "Chat session not found or you do not have access",
					statusCode: 404,
				});
			}

			// Check if files were uploaded
			if (
				!req.files ||
				!Array.isArray(req.files) ||
				req.files.length === 0
			) {
				return res.status(400).json({
					error: "Bad Request",
					message: "No files uploaded",
					statusCode: 400,
				});
			}

			// Check existing file count
			const existingFiles =
				await db.findFilesByChatSessionId(chatSessionId);
			if (
				existingFiles.length + req.files.length >
				fileProcessing.FILE_LIMITS.MAX_FILES_PER_SESSION
			) {
				// Clean up uploaded files
				for (const file of req.files) {
					fs.unlinkSync(file.path);
				}

				return res.status(400).json({
					error: "Bad Request",
					message: `Maximum ${fileProcessing.FILE_LIMITS.MAX_FILES_PER_SESSION} files allowed per chat session`,
					statusCode: 400,
				});
			}

			// Process each uploaded file
			const uploadedFiles = [];
			const processingErrors: Array<{
				filename: string;
				errors: string[];
			}> = [];

			for (const file of req.files) {
				try {
					// Process file using the file-processing service
					const result = await fileProcessing.processUploadedFile(
						file.path,
						file.originalname,
						file.mimetype,
						file.size,
					);

					if (!result.isValid) {
						// Track processing errors but continue with other files
						processingErrors.push({
							filename: file.originalname,
							errors: result.errors,
						});

						// Delete the problematic file
						fs.unlinkSync(file.path);
						continue;
					}

					// Create database record with processed text
					const uploadedFile = await db.createUploadedFile({
						chatSessionId,
						filename: file.originalname,
						mimeType: file.mimetype,
						storageUrl: file.path,
						extractedText: result.extractedText,
					});

					uploadedFiles.push({
						...uploadedFile,
						wordCount: result.wordCount,
						characterCount: result.characterCount,
					});
				} catch (error) {
					console.error(
						`Error processing file ${file.originalname}:`,
						error,
					);

					// Track error and continue
					processingErrors.push({
						filename: file.originalname,
						errors: [
							error instanceof Error
								? error.message
								: "Unknown processing error",
						],
					});

					// Delete the problematic file
					try {
						fs.unlinkSync(file.path);
					} catch (unlinkError) {
						console.error("Error deleting file:", unlinkError);
					}
				}
			}

			// Return response with both successes and errors
			if (uploadedFiles.length === 0 && processingErrors.length > 0) {
				// All files failed processing
				return res.status(422).json({
					error: "Unprocessable Entity",
					message: "All files failed processing",
					processingErrors,
					statusCode: 422,
				});
			}

			// Some or all files succeeded
			const response: Record<string, unknown> = {
				message: `Successfully uploaded ${uploadedFiles.length} file(s)`,
				files: uploadedFiles,
			};

			if (processingErrors.length > 0) {
				response.warnings = processingErrors;
			}

			res.status(201).json(response);
		} catch (error) {
			// Clean up uploaded files on error
			if (req.files && Array.isArray(req.files)) {
				for (const file of req.files) {
					try {
						fs.unlinkSync(file.path);
					} catch (unlinkError) {
						console.error("Error deleting file:", unlinkError);
					}
				}
			}

			console.error("Error uploading files:", error);

			// Handle multer errors
			if (error instanceof multer.MulterError) {
				if (error.code === "LIMIT_FILE_SIZE") {
					return res.status(400).json({
						error: "Bad Request",
						message: `File size exceeds ${fileProcessing.FILE_LIMITS.MAX_FILE_SIZE / (1024 * 1024)}MB limit`,
						statusCode: 400,
					});
				} else if (error.code === "LIMIT_FILE_COUNT") {
					return res.status(400).json({
						error: "Bad Request",
						message: `Maximum ${fileProcessing.FILE_LIMITS.MAX_FILES_PER_SESSION} files allowed`,
						statusCode: 400,
					});
				}
			}

			res.status(500).json({
				error: "Internal Server Error",
				message: "Failed to upload files",
				statusCode: 500,
			});
		}
	},
);

/**
 * @swagger
 * /api/upload/{chatSessionId}:
 *   get:
 *     summary: List uploaded files
 *     description: Get all uploaded files for a specific chat session
 *     tags: [File Upload]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: chatSessionId
 *         required: true
 *         schema:
 *           type: string
 *         description: Chat session ID
 *     responses:
 *       200:
 *         description: List of uploaded files
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/UploadedFile'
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
router.get(
	"/:chatSessionId",
	requireAuth,
	async (req: Request, res: Response) => {
		try {
			if (!req.user) {
				return res.status(401).json({
					error: "Unauthorized",
					message: "User not authenticated",
					statusCode: 401,
				});
			}

			const chatSessionId = req.params.chatSessionId as string;

			// Verify ownership
			const ownsSession = await db.userOwnsChatSession(
				req.user.id,
				chatSessionId,
			);
			if (!ownsSession) {
				return res.status(404).json({
					error: "Not Found",
					message: "Chat session not found or you do not have access",
					statusCode: 404,
				});
			}

			// Get files
			const files = await db.findFilesByChatSessionId(chatSessionId);

			res.json(files);
		} catch (error) {
			console.error("Error fetching files:", error);
			res.status(500).json({
				error: "Internal Server Error",
				message: "Failed to fetch files",
				statusCode: 500,
			});
		}
	},
);

/**
 * @swagger
 * /api/upload/{fileId}:
 *   delete:
 *     summary: Delete an uploaded file
 *     description: Deletes a specific uploaded file from storage and database
 *     tags: [File Upload]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: fileId
 *         required: true
 *         schema:
 *           type: string
 *         description: File ID
 *     responses:
 *       204:
 *         description: File deleted successfully
 *       401:
 *         description: Not authenticated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: No access to this file
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: File not found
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
router.delete("/:fileId", requireAuth, async (req: Request, res: Response) => {
	try {
		if (!req.user) {
			return res.status(401).json({
				error: "Unauthorized",
				message: "User not authenticated",
				statusCode: 401,
			});
		}

		const fileId = req.params.fileId as string;

		// Get file
		const file = await db.findFileById(fileId);
		if (!file) {
			return res.status(404).json({
				error: "Not Found",
				message: "File not found",
				statusCode: 404,
			});
		}

		// Verify ownership
		const ownsSession = await db.userOwnsChatSession(
			req.user.id,
			file.chatSessionId,
		);
		if (!ownsSession) {
			return res.status(404).json({
				error: "Not Found",
				message: "File not found or you do not have access",
				statusCode: 404,
			});
		}

		// Delete file from filesystem
		try {
			fs.unlinkSync(file.storageUrl);
		} catch (fsError) {
			console.error("Error deleting file from filesystem:", fsError);
			// Continue with database deletion even if file doesn't exist
		}

		// Delete from database
		await db.deleteFile(fileId);

		res.status(204).send();
	} catch (error) {
		console.error("Error deleting file:", error);
		res.status(500).json({
			error: "Internal Server Error",
			message: "Failed to delete file",
			statusCode: 500,
		});
	}
});

export default router;
