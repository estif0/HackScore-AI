/**
 * File Processing Service
 * Handles text extraction, normalization, and validation for uploaded files
 */

import fs from "fs";
import { PDFParse } from "pdf-parse";

// ============================================
// TYPE DEFINITIONS
// ============================================

export interface FileProcessingResult {
	extractedText: string;
	wordCount: number;
	characterCount: number;
	isValid: boolean;
	errors: string[];
}

export interface TextNormalizationOptions {
	removeExtraWhitespace?: boolean;
	removeSpecialCharacters?: boolean;
	maxLength?: number;
	preserveFormatting?: boolean;
}

// ============================================
// CONSTANTS
// ============================================

export const FILE_LIMITS = {
	MAX_FILE_SIZE: 5 * 1024 * 1024, // 5MB
	MAX_FILES_PER_SESSION: 3,
	MAX_TEXT_LENGTH: 50000, // characters
	MIN_TEXT_LENGTH: 10, // characters
};

export const SUPPORTED_MIME_TYPES = {
	TXT: "text/plain",
	MARKDOWN: "text/markdown",
	MARKDOWN_X: "text/x-markdown",
	PDF: "application/pdf",
} as const;

export const ALLOWED_MIME_TYPES = Object.values(
	SUPPORTED_MIME_TYPES,
) as readonly string[];

// ============================================
// TEXT EXTRACTION FUNCTIONS
// ============================================

/**
 * Extract text from .txt file
 */
async function extractTextFromTxt(filePath: string): Promise<string> {
	try {
		const content = await fs.promises.readFile(filePath, "utf-8");
		return content;
	} catch (error) {
		throw new Error(
			`Failed to read text file: ${error instanceof Error ? error.message : "Unknown error"}`,
		);
	}
}

/**
 * Extract text from .md (Markdown) file
 */
async function extractTextFromMarkdown(filePath: string): Promise<string> {
	try {
		const content = await fs.promises.readFile(filePath, "utf-8");
		// For MVP, we'll keep markdown as-is
		// Future enhancement: could strip markdown syntax if needed
		return content;
	} catch (error) {
		throw new Error(
			`Failed to read markdown file: ${error instanceof Error ? error.message : "Unknown error"}`,
		);
	}
}

/**
 * Extract text from .pdf file using pdf-parse
 */
async function extractTextFromPdf(filePath: string): Promise<string> {
	try {
		const dataBuffer = await fs.promises.readFile(filePath);
		// Convert Buffer to Uint8Array for pdf-parse
		const uint8Array = new Uint8Array(dataBuffer);
		const parser = new PDFParse(uint8Array);
		const pdfData = await parser.getText();

		if (!pdfData.text || pdfData.text.trim().length === 0) {
			throw new Error(
				"PDF appears to be empty or contains no extractable text",
			);
		}

		return pdfData.text;
	} catch (error) {
		throw new Error(
			`Failed to extract text from PDF: ${error instanceof Error ? error.message : "Unknown error"}`,
		);
	}
}

/**
 * Main text extraction function - routes to appropriate handler based on MIME type
 */
export async function extractTextFromFile(
	filePath: string,
	mimeType: string,
): Promise<string> {
	// Validate file exists
	if (!fs.existsSync(filePath)) {
		throw new Error("File not found");
	}

	// If MIME type is not recognized, try to determine from file extension
	let effectiveMimeType = mimeType;
	if (!ALLOWED_MIME_TYPES.includes(mimeType)) {
		const ext = filePath.substring(filePath.lastIndexOf(".")).toLowerCase();
		const mimeFromExt = getMimeTypeFromExtension(ext);
		if (mimeFromExt) {
			effectiveMimeType = mimeFromExt;
		}
	}

	// Route to appropriate extraction function
	switch (effectiveMimeType) {
		case SUPPORTED_MIME_TYPES.TXT:
			return await extractTextFromTxt(filePath);

		case SUPPORTED_MIME_TYPES.MARKDOWN:
			return await extractTextFromMarkdown(filePath);
		case SUPPORTED_MIME_TYPES.MARKDOWN_X:
			return await extractTextFromMarkdown(filePath);

		case SUPPORTED_MIME_TYPES.PDF:
			return await extractTextFromPdf(filePath);

		default:
			throw new Error(
				`Unsupported file type: ${effectiveMimeType} (original: ${mimeType})`,
			);
	}
}

// ============================================
// TEXT NORMALIZATION & CLEANING
// ============================================

/**
 * Normalize and clean extracted text
 */
export function normalizeText(
	text: string,
	options: TextNormalizationOptions = {},
): string {
	const {
		removeExtraWhitespace = true,
		removeSpecialCharacters = false,
		maxLength = FILE_LIMITS.MAX_TEXT_LENGTH,
		preserveFormatting = true,
	} = options;

	let normalized = text;

	// Remove null bytes and other problematic characters
	normalized = normalized.replace(/\0/g, "");

	// Remove or normalize control characters (except newlines/tabs if preserving formatting)
	if (preserveFormatting) {
		// Keep newlines and tabs
		normalized = normalized.replace(
			/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g,
			"",
		);
	} else {
		// Remove all control characters
		normalized = normalized.replace(/[\x00-\x1F\x7F]/g, " ");
	}

	// Remove extra whitespace
	if (removeExtraWhitespace) {
		if (preserveFormatting) {
			// Collapse multiple spaces but keep newlines
			normalized = normalized.replace(/ +/g, " ");
			// Collapse multiple newlines to max 2
			normalized = normalized.replace(/\n{3,}/g, "\n\n");
		} else {
			// Collapse all whitespace
			normalized = normalized.replace(/\s+/g, " ");
		}
	}

	// Remove special characters if requested
	if (removeSpecialCharacters) {
		// Keep alphanumeric, spaces, and basic punctuation
		normalized = normalized.replace(/[^a-zA-Z0-9\s.,!?;:()\-'"]/g, "");
	}

	// Trim leading/trailing whitespace
	normalized = normalized.trim();

	// Truncate if exceeds max length
	if (normalized.length > maxLength) {
		normalized = normalized.substring(0, maxLength) + "... [truncated]";
	}

	return normalized;
}

/**
 * Clean text specifically for AI processing
 * More aggressive normalization for consistent LLM input
 */
export function cleanTextForAI(text: string): string {
	return normalizeText(text, {
		removeExtraWhitespace: true,
		removeSpecialCharacters: false,
		maxLength: FILE_LIMITS.MAX_TEXT_LENGTH,
		preserveFormatting: true,
	});
}

// ============================================
// VALIDATION FUNCTIONS
// ============================================

/**
 * Validate extracted text meets requirements
 */
export function validateExtractedText(text: string): {
	isValid: boolean;
	errors: string[];
} {
	const errors: string[] = [];

	// Check minimum length
	if (text.trim().length < FILE_LIMITS.MIN_TEXT_LENGTH) {
		errors.push(
			`Text is too short (minimum ${FILE_LIMITS.MIN_TEXT_LENGTH} characters)`,
		);
	}

	// Check maximum length
	if (text.length > FILE_LIMITS.MAX_TEXT_LENGTH) {
		errors.push(
			`Text exceeds maximum length (${FILE_LIMITS.MAX_TEXT_LENGTH} characters)`,
		);
	}

	// Check for empty or whitespace-only content
	if (text.trim().length === 0) {
		errors.push("File contains no readable text");
	}

	return {
		isValid: errors.length === 0,
		errors,
	};
}

/**
 * Validate file metadata
 */
export function validateFileMetadata(
	filename: string,
	mimeType: string,
	fileSize: number,
): { isValid: boolean; errors: string[] } {
	const errors: string[] = [];

	// Check file size
	if (fileSize > FILE_LIMITS.MAX_FILE_SIZE) {
		errors.push(
			`File size exceeds ${FILE_LIMITS.MAX_FILE_SIZE / (1024 * 1024)}MB limit`,
		);
	}

	// Check MIME type - also accept based on file extension (browsers send different MIME types)
	const ext = getFileExtension(filename).toLowerCase();
	const allowedExtensions = [".txt", ".md", ".markdown", ".pdf"];
	const isMimeTypeValid = ALLOWED_MIME_TYPES.includes(mimeType);
	const isExtensionValid = allowedExtensions.includes(ext);

	if (!isMimeTypeValid && !isExtensionValid) {
		errors.push(
			`Unsupported file type. Allowed types: .txt, .md, .markdown, .pdf`,
		);
	}

	// Check filename
	if (!filename || filename.trim().length === 0) {
		errors.push("Filename is required");
	}

	// Check for suspicious filenames
	if (
		filename.includes("..") ||
		filename.includes("/") ||
		filename.includes("\\")
	) {
		errors.push("Invalid filename");
	}

	return {
		isValid: errors.length === 0,
		errors,
	};
}

// ============================================
// COMPREHENSIVE PROCESSING FUNCTION
// ============================================

/**
 * Process uploaded file: extract, clean, and validate text
 * This is the main function used by the upload route
 */
export async function processUploadedFile(
	filePath: string,
	filename: string,
	mimeType: string,
	fileSize: number,
): Promise<FileProcessingResult> {
	const errors: string[] = [];

	// 1. Validate metadata
	const metadataValidation = validateFileMetadata(
		filename,
		mimeType,
		fileSize,
	);
	if (!metadataValidation.isValid) {
		return {
			extractedText: "",
			wordCount: 0,
			characterCount: 0,
			isValid: false,
			errors: metadataValidation.errors,
		};
	}

	try {
		// 2. Extract text
		let rawText = await extractTextFromFile(filePath, mimeType);

		// 3. Clean and normalize
		const cleanedText = cleanTextForAI(rawText);

		// 4. Validate extracted text
		const textValidation = validateExtractedText(cleanedText);
		if (!textValidation.isValid) {
			return {
				extractedText: cleanedText,
				wordCount: cleanedText.split(/\s+/).length,
				characterCount: cleanedText.length,
				isValid: false,
				errors: textValidation.errors,
			};
		}

		// 5. Calculate metrics
		const wordCount = cleanedText
			.split(/\s+/)
			.filter((w) => w.length > 0).length;
		const characterCount = cleanedText.length;

		return {
			extractedText: cleanedText,
			wordCount,
			characterCount,
			isValid: true,
			errors: [],
		};
	} catch (error) {
		errors.push(
			error instanceof Error ? error.message : "Unknown processing error",
		);

		return {
			extractedText: "",
			wordCount: 0,
			characterCount: 0,
			isValid: false,
			errors,
		};
	}
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Get file extension from filename
 */
export function getFileExtension(filename: string): string {
	const parts = filename.split(".");
	return parts.length > 1 ? `.${parts[parts.length - 1]}` : "";
}

/**
 * Get human-readable file size
 */
export function formatFileSize(bytes: number): string {
	const units = ["B", "KB", "MB", "GB"];
	let size = bytes;
	let unitIndex = 0;

	while (size >= 1024 && unitIndex < units.length - 1) {
		size /= 1024;
		unitIndex++;
	}

	return `${size.toFixed(2)} ${units[unitIndex]}`;
}

/**
 * Check if MIME type is supported
 */
export function isSupportedMimeType(mimeType: string): boolean {
	return ALLOWED_MIME_TYPES.includes(mimeType);
}

/**
 * Get MIME type from file extension
 */
export function getMimeTypeFromExtension(extension: string): string | null {
	const ext = extension.toLowerCase();
	switch (ext) {
		case ".txt":
			return SUPPORTED_MIME_TYPES.TXT;
		case ".md":
		case ".markdown":
			return SUPPORTED_MIME_TYPES.MARKDOWN;
		case ".pdf":
			return SUPPORTED_MIME_TYPES.PDF;
		default:
			return null;
	}
}
