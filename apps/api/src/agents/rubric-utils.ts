import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * Load and retrieve the judging rubric (RAG implementation)
 */
export function loadRubric(): string {
  try {
    const rubricPath = join(__dirname, "../knowledge/rubric.txt");
    const rubric = readFileSync(rubricPath, "utf-8");

    if (!rubric || rubric.trim().length === 0) {
      throw new Error("Rubric file is empty");
    }

    return rubric;
  } catch (error) {
    throw new Error(
      `Failed to load rubric: ${error instanceof Error ? error.message : "Unknown error"}`,
    );
  }
}

/**
 * Format rubric for prompt injection
 */
export function formatRubricForPrompt(rubric: string): string {
  return `
# JUDGING RUBRIC (Use this to evaluate the submission)

${rubric}

IMPORTANT: You must follow this rubric exactly when scoring. Provide your score (1-10) and justification (2-3 sentences).
`.trim();
}
