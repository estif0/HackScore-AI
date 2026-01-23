import type {
  AgentState,
  CategoryScore,
  RubricCategory,
} from "@hackscore/shared";
import { llm } from "../config/llm.js";
import { assembleSubmissionText } from "./submission-utils.js";

const CATEGORIES: readonly RubricCategory[] = [
  "Innovation",
  "Technical Complexity",
  "Practical Impact",
  "Clarity & Presentation",
  "Feasibility",
];

/**
 * Evaluate a single category
 */
async function evaluateCategory(
  category: RubricCategory,
  submissionText: string,
  rubric: string,
): Promise<CategoryScore> {
  const prompt = `You are an expert hackathon judge. Evaluate this project for: **${category}**

# Project Submission:
${submissionText}

# Judging Rubric:
${rubric}

Based on the rubric, provide your evaluation for ${category} ONLY.

Respond ONLY with a JSON object (no markdown, no extra text):
{
  "score": <number 1-10>,
  "reasoning": "<2-3 sentences explaining your score>"
}`;

  const response = await llm.invoke(prompt);
  const content = response.content.toString();

  try {
    // Extract JSON
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    const jsonStr = jsonMatch ? jsonMatch[0] : content;
    const parsed = JSON.parse(jsonStr);

    // Validate and clamp score
    let score = Number(parsed.score);
    if (isNaN(score) || score < 1) score = 1;
    if (score > 10) score = 10;

    return {
      category,
      score,
      reasoning: parsed.reasoning || "No reasoning provided",
    };
  } catch (error) {
    // Fallback score
    return {
      category,
      score: 5,
      reasoning: `Error parsing evaluation: ${error instanceof Error ? error.message : "Unknown error"}`,
    };
  }
}

/**
 * Evaluate all categories in parallel
 */
export async function evaluateCategories(
  state: AgentState,
): Promise<Partial<AgentState>> {
  if (!state.submissionContext) {
    throw new Error("No submission context");
  }
  if (!state.rubric) {
    throw new Error("No rubric loaded");
  }

  const submissionText = assembleSubmissionText(state.submissionContext);

  // Evaluate all 5 categories in parallel
  const scores = await Promise.all(
    CATEGORIES.map((category) =>
      evaluateCategory(category, submissionText, state.rubric!),
    ),
  );

  return {
    categoryScores: scores,
  };
}
