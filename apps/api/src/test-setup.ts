import "dotenv/config";
import { loadRubric } from "./agents/rubric-utils.js";
import {
  validateSubmissionContext,
  assembleSubmissionText,
} from "./agents/submission-utils.js";
import type { SubmissionContext } from "@hackscore/shared";

console.log("🧪 HackScore-AI Setup Validation\n");

/**
 * ---------------------------------------------------------
 * Test 1: Environment Variables (LLM Provider Check)
 * ---------------------------------------------------------
 */
console.log("📋 Test 1: Environment Variables");

const hasGroqKey = !!process.env.GROQ_API_KEY;
const hasOpenAIKey = !!process.env.OPENAI_API_KEY;
const hasGeminiKey = !!process.env.GEMINI_API_KEY;

console.log(`  GROQ_API_KEY:   ${hasGroqKey ? "✅ Set" : "❌ Missing"}`);
console.log(`  OPENAI_API_KEY: ${hasOpenAIKey ? "✅ Set" : "❌ Missing"}`);
console.log(`  GEMINI_API_KEY: ${hasGeminiKey ? "✅ Set" : "❌ Missing"}`);

if (!hasGroqKey && !hasOpenAIKey && !hasGeminiKey) {
  console.log("\n❌ Setup failed: No LLM API key found");
  console.log("\nProvide ONE of the following:");
  console.log("• GROQ_API_KEY   → https://console.groq.com/keys (FAST + FREE)");
  console.log("• OPENAI_API_KEY → https://platform.openai.com/api-keys");
  console.log("• GEMINI_API_KEY → https://aistudio.google.com/app/apikey");
  process.exit(1);
}

console.log("  ✅ At least one LLM provider available");

/**
 * ---------------------------------------------------------
 * Test 2: Rubric Loading (RAG)
 * ---------------------------------------------------------
 */
console.log("\n📋 Test 2: Rubric Loading (RAG)");

try {
  const rubric = loadRubric();
  console.log(`  ✅ Rubric loaded: ${rubric.length} characters`);

  const categories = [
    "Innovation",
    "Technical Complexity",
    "Practical Impact",
    "Clarity & Presentation",
    "Feasibility",
  ];

  const missingCategories = categories.filter((cat) => !rubric.includes(cat));

  if (missingCategories.length > 0) {
    console.log(`  ⚠️  Missing categories: ${missingCategories.join(", ")}`);
  } else {
    console.log("  ✅ All 5 categories present");
  }
} catch (error) {
  console.log(
    `  ❌ Error loading rubric: ${
      error instanceof Error ? error.message : "Unknown error"
    }`,
  );
  process.exit(1);
}

/**
 * ---------------------------------------------------------
 * Test 3: Submission Context Assembly
 * ---------------------------------------------------------
 */
console.log("\n📋 Test 3: Submission Context Assembly");

const testContext: SubmissionContext = {
  descriptionText: "Test project for validation",
  readmeText: "# Test README",
  uploadedDocsText: ["Doc 1", "Doc 2"],
  codeSnippetsText: "console.log('test');",
};

try {
  validateSubmissionContext(testContext);
  console.log("  ✅ Validation passed");

  const assembled = assembleSubmissionText(testContext);
  console.log(`  ✅ Assembly successful: ${assembled.length} characters`);
} catch (error) {
  console.log(
    `  ❌ Submission error: ${
      error instanceof Error ? error.message : "Unknown error"
    }`,
  );
  process.exit(1);
}

/**
 * ---------------------------------------------------------
 * Test 4: LangChain Dependencies
 * ---------------------------------------------------------
 */
console.log("\n📋 Test 4: LangChain Dependencies");

try {
  await import("@langchain/core");
  console.log("  ✅ @langchain/core");

  await import("@langchain/langgraph");
  console.log("  ✅ @langchain/langgraph");

  if (hasGroqKey) {
    await import("@langchain/groq");
    console.log("  ✅ @langchain/groq");
  }

  if (hasOpenAIKey) {
    await import("@langchain/openai");
    console.log("  ✅ @langchain/openai");
  }

  if (hasGeminiKey) {
    await import("@langchain/google-genai");
    console.log("  ✅ @langchain/google-genai");
  }
} catch (error) {
  console.log(
    `  ❌ Dependency error: ${
      error instanceof Error ? error.message : "Unknown error"
    }`,
  );
  process.exit(1);
}

console.log("\n✅ All setup tests passed!");
console.log("🚀 Next step: Run `pnpm test:eval` to test full evaluation");
