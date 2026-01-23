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
	// Allowed MIME types
	const allowedMimeTypes = [
		"text/plain", // .txt
		"text/markdown", // .md
		"application/pdf", // .pdf
	];

	if (allowedMimeTypes.includes(file.mimetype)) {
		cb(null, true);
	} else {
		cb(
			new Error(
				"Invalid file type. Only .txt, .md, and .pdf files are allowed.",
			),
		);
	}
};

// Configure multer
const upload = multer({
	storage,
	fileFilter,
	limits: {
		fileSize: 5 * 1024 * 1024, // 5MB max file size
		files: 3, // Max 3 files
	},
});

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Extract text from uploaded file
 */
async function extractTextFromFile(
	filePath: string,
	mimeType: string,
): Promise<string> {
	if (mimeType === "text/plain" || mimeType === "text/markdown") {
		// Read text files directly
		return fs.promises.readFile(filePath, "utf-8");
	} else if (mimeType === "application/pdf") {
		// TODO: For Phase 7, implement PDF text extraction
		// For now, return placeholder
		return "[PDF content extraction not yet implemented]";
	}
	return "";
}

// ============================================
// UPLOAD ENDPOINTS
// ============================================

/**
 * POST /api/upload
 * Upload files for a chat session
 */
router.post(
	"/",
	requireAuth,
	upload.array("files", 3),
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
			if (existingFiles.length + req.files.length > 3) {
				// Clean up uploaded files
				for (const file of req.files) {
					fs.unlinkSync(file.path);
				}

				return res.status(400).json({
					error: "Bad Request",
					message: "Maximum 3 files allowed per chat session",
					statusCode: 400,
				});
			}

			// Process each uploaded file
			const uploadedFiles = [];

			for (const file of req.files) {
				try {
					// Extract text from file
					const extractedText = await extractTextFromFile(
						file.path,
						file.mimetype,
					);

					// Create database record
					const uploadedFile = await db.createUploadedFile({
						chatSessionId,
						filename: file.originalname,
						mimeType: file.mimetype,
						storageUrl: file.path,
						extractedText,
					});

					uploadedFiles.push(uploadedFile);
				} catch (error) {
					console.error(
						`Error processing file ${file.originalname}:`,
						error,
					);
					// Continue processing other files
				}
			}

			res.status(201).json({
				message: "Files uploaded successfully",
				files: uploadedFiles,
			});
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
						message: "File size exceeds 5MB limit",
						statusCode: 400,
					});
				} else if (error.code === "LIMIT_FILE_COUNT") {
					return res.status(400).json({
						error: "Bad Request",
						message: "Maximum 3 files allowed",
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
 * GET /api/upload/:chatSessionId
 * Get all uploaded files for a chat session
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
 * DELETE /api/upload/:fileId
 * Delete an uploaded file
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
