import type { SubmissionContext } from "@hackscore/shared";
import { TOKEN_LIMITS, truncateText } from "../config/llm.js";
import type { UploadedFile } from "@prisma/client";

/**
 * Validate submission context
 */
export function validateSubmissionContext(context: SubmissionContext): void {
	if (
		!context.descriptionText ||
		context.descriptionText.trim().length === 0
	) {
		throw new Error("Project description is required");
	}

	if (context.descriptionText.length > TOKEN_LIMITS.MAX_SUBMISSION_LENGTH) {
		throw new Error(
			`Project description exceeds maximum length of ${TOKEN_LIMITS.MAX_SUBMISSION_LENGTH} characters`,
		);
	}
}

/**
 * Assemble SubmissionContext from user input and uploaded files
 */
export function assembleSubmissionContext(
	descriptionText: string,
	readmeText?: string,
	codeSnippetsText?: string,
	uploadedFiles?: UploadedFile[],
): SubmissionContext {
	const context: SubmissionContext = {
		descriptionText: descriptionText.trim(),
		uploadedDocsText: [],
	};

	// Add optional fields
	if (readmeText && readmeText.trim()) {
		context.readmeText = readmeText.trim();
	}

	if (codeSnippetsText && codeSnippetsText.trim()) {
		context.codeSnippetsText = codeSnippetsText.trim();
	}

	// Add uploaded documentation texts
	if (uploadedFiles && uploadedFiles.length > 0) {
		context.uploadedDocsText = uploadedFiles
			.map((file) => {
				// Prepend filename to help AI understand context
				return `--- ${file.filename} ---\n${file.extractedText}`;
			})
			.filter((text) => text.trim().length > 0);
	}

	return context;
}

/**
 * Assemble submission text for agent processing
 */
export function assembleSubmissionText(context: SubmissionContext): string {
	const parts: string[] = [];

	// Always include description
	parts.push("## Project Description");
	parts.push(truncateText(context.descriptionText, 5000));

	// Add README if provided
	if (context.readmeText && context.readmeText.trim()) {
		parts.push("\n## README");
		parts.push(truncateText(context.readmeText, 3000));
	}

	// Add uploaded documentation
	if (context.uploadedDocsText && context.uploadedDocsText.length > 0) {
		parts.push("\n## Additional Documentation");
		context.uploadedDocsText.forEach((doc, index) => {
			parts.push(`\n### Document ${index + 1}`);
			parts.push(truncateText(doc, 2000));
		});
	}

	// Add code snippets if provided
	if (context.codeSnippetsText && context.codeSnippetsText.trim()) {
		parts.push("\n## Code Snippets");
		parts.push("```");
		parts.push(truncateText(context.codeSnippetsText, 2000));
		parts.push("```");
	}

	return parts.join("\n");
}
