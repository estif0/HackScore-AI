import type { AgentState, SubmissionSummary } from "@hackscore/shared";
import { fastLLM } from "../config/llm.js";
import { assembleSubmissionText } from "./submission-utils.js";

/**
 * Submission Ingest Agent
 * Parses raw submission into structured summary
 */
export async function ingestSubmission(
  state: AgentState,
): Promise<Partial<AgentState>> {
  if (!state.submissionContext) {
    throw new Error("No submission context provided");
  }

  const fullText = assembleSubmissionText(state.submissionContext);

  const prompt = `You are a hackathon project analyzer. Extract key information from this submission.

${fullText}

Extract and return ONLY a JSON object with this structure (no markdown, no extra text):
{
  "problem": "What problem does this solve?",
  "solution": "What is the proposed solution?",
  "targetUsers": "Who will use this?",
  "techStack": "What technologies are used?",
  "keyFeatures": "List 2-3 main features"
}`;

  const response = await fastLLM.invoke(prompt);
  const content = response.content.toString();

  // Parse JSON from response
  let summary: SubmissionSummary;
  try {
    // Try to extract JSON if wrapped in markdown or text
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    const jsonStr = jsonMatch ? jsonMatch[0] : content;
    summary = JSON.parse(jsonStr);
  } catch (error) {
    // Fallback: create basic summary
    summary = {
      problem: "Unable to parse problem statement",
      solution: "Unable to parse solution",
      targetUsers: "Not specified",
      techStack: "Not specified",
      keyFeatures: "Not specified",
    };
  }

  return {
    submissionSummary: summary,
  };
}
