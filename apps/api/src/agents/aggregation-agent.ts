import type { AgentState } from "@hackscore/shared";
import { llm } from "../config/llm.js";

/**
 * Calculate final score (simple average)
 */
function calculateFinalScore(scores: number[]): number {
  if (scores.length === 0) return 0;
  const sum = scores.reduce((acc, score) => acc + score, 0);
  return Number((sum / scores.length).toFixed(2));
}

/**
 * Assign verdict based on score thresholds
 */
function assignVerdict(finalScore: number): string {
  if (finalScore >= 8.0) return "Strong Candidate";
  if (finalScore >= 6.0) return "Promising but Needs Work";
  return "Not Hackathon-Ready";
}

/**
 * Generate final summary using LLM
 */
async function generateSummary(
  state: AgentState,
  finalScore: number,
  verdict: string,
): Promise<string> {
  const scoresText = state.categoryScores
    ?.map((cs) => `- ${cs.category}: ${cs.score}/10 - ${cs.reasoning}`)
    .join("\n");

  const prompt = `Summarize this hackathon project evaluation in 3-4 sentences.

Final Score: ${finalScore}/10
Verdict: ${verdict}

Category Scores:
${scoresText}

Project: ${state.submissionSummary?.problem || "N/A"}

Provide a concise summary highlighting strengths and areas for improvement.`;

  const response = await llm.invoke(prompt);
  return response.content.toString().trim();
}

/**
 * Aggregation Agent
 * Combines category scores into final verdict
 */
export async function aggregateResults(
  state: AgentState,
): Promise<Partial<AgentState>> {
  if (!state.categoryScores || state.categoryScores.length === 0) {
    throw new Error("No category scores to aggregate");
  }

  const scores = state.categoryScores.map((cs) => cs.score);
  const finalScore = calculateFinalScore(scores);
  const verdict = assignVerdict(finalScore);
  const summary = await generateSummary(state, finalScore, verdict);

  return {
    finalScore,
    verdict,
    finalSummary: summary,
  };
}
