import { StateGraph, Annotation, END } from "@langchain/langgraph";
import type { SubmissionContext, AgentState } from "@hackscore/shared";
import { ingestSubmission } from "./ingest-agent.js";
import { evaluateCategories } from "./category-agents.js";
import { aggregateResults } from "./aggregation-agent.js";
import { loadRubric } from "./rubric-utils.js";
import { validateSubmissionContext } from "./submission-utils.js";

/**
 * Define the state annotation for type-safe state management
 */
const StateAnnotation = Annotation.Root({
  submissionContext: Annotation<SubmissionContext | undefined>,
  rubric: Annotation<string | undefined>,
  submissionSummary: Annotation<any>,
  categoryScores: Annotation<any[]>,
  finalScore: Annotation<number | undefined>,
  verdict: Annotation<string | undefined>,
  finalSummary: Annotation<string | undefined>,
});

/**
 * Node: Load rubric (RAG)
 */
async function retrieveRubric(
  state: typeof StateAnnotation.State,
): Promise<Partial<typeof StateAnnotation.State>> {
  const rubric = loadRubric();
  return { rubric };
}

/**
 * Build the evaluation graph (DAG)
 */
function buildEvaluationGraph() {
  const workflow = new StateGraph(StateAnnotation)
    .addNode("ingest", ingestSubmission)
    .addNode("retrieveRubric", retrieveRubric)
    .addNode("evaluateCategories", evaluateCategories)
    .addNode("aggregate", aggregateResults)
    .addEdge("__start__", "ingest")
    .addEdge("ingest", "retrieveRubric")
    .addEdge("retrieveRubric", "evaluateCategories")
    .addEdge("evaluateCategories", "aggregate")
    .addEdge("aggregate", END);

  return workflow.compile();
}

// Singleton graph instance
const graph = buildEvaluationGraph();

/**
 * Run complete evaluation
 */
export async function runEvaluation(
  context: SubmissionContext,
): Promise<AgentState> {
  // Validate input
  validateSubmissionContext(context);

  // Execute graph
  const result = await graph.invoke({
    submissionContext: context,
  });

  return result as AgentState;
}

/**
 * Stream evaluation results (for SSE)
 */
export async function* streamEvaluation(context: SubmissionContext) {
  validateSubmissionContext(context);

  yield { type: "started", message: "Evaluation started" };

  for await (const event of await graph.stream({
    submissionContext: context,
  })) {
    yield { type: "progress", event };
  }

  yield { type: "complete", message: "Evaluation complete" };
}
