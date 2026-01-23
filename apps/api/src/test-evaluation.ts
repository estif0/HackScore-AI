import "dotenv/config";
import { runEvaluation } from "./agents/index.js";
import type { SubmissionContext } from "@hackscore/shared";

console.log("🧪 Testing HackScore-AI Evaluation System\n");

// Sample hackathon project submission
const testSubmission: SubmissionContext = {
  descriptionText: `
# EcoTrack - Smart Waste Management System

EcoTrack is an AI-powered waste management platform that helps cities optimize garbage collection routes and reduce environmental impact.

## The Problem
Cities waste millions of dollars on inefficient garbage collection routes. Trucks often visit bins that aren't full, wasting fuel and increasing carbon emissions.

## Our Solution
EcoTrack uses IoT sensors in garbage bins to monitor fill levels in real-time. Our AI algorithm optimizes collection routes dynamically, ensuring trucks only visit bins that need emptying.

## Key Features
- Real-time bin monitoring with IoT sensors
- AI-powered route optimization
- Mobile app for waste collection drivers
- Dashboard for city officials with analytics
- 30% reduction in fuel costs (based on pilot data)

## Tech Stack
- Frontend: React Native (mobile), React (web dashboard)
- Backend: Node.js + Express
- AI: TensorFlow for route optimization
- Database: PostgreSQL + TimescaleDB for sensor data
- IoT: Arduino-based sensors with LoRaWAN connectivity
  `,
  readmeText: `
# EcoTrack

## Installation
\`\`\`bash
npm install
npm run dev
\`\`\`

## API Endpoints
- GET /api/bins - List all bins
- GET /api/routes - Get optimized routes
- POST /api/sensors/data - Receive sensor data
  `,
  uploadedDocsText: [
    "Pilot Results: Tested in 3 neighborhoods for 2 months. Achieved 28% reduction in collection trips and 31% fuel savings.",
  ],
  codeSnippetsText: `
// Route optimization algorithm
function optimizeRoute(bins, truck) {
  const fullBins = bins.filter(b => b.fillLevel > 0.8);
  return calculateShortestPath(truck.location, fullBins);
}
  `,
};

async function runTest() {
  try {
    console.log("📦 Starting evaluation...\n");

    const result = await runEvaluation(testSubmission);

    console.log("✅ Evaluation Complete!\n");
    console.log("═══════════════════════════════════════════════════\n");

    // Display submission summary
    if (result.submissionSummary) {
      console.log("📋 Submission Summary:");
      console.log(`  Problem: ${result.submissionSummary.problem}`);
      console.log(`  Solution: ${result.submissionSummary.solution}`);
      console.log(`  Target Users: ${result.submissionSummary.targetUsers}`);
      console.log(`  Tech Stack: ${result.submissionSummary.techStack}`);
      console.log();
    }

    // Display category scores
    if (result.categoryScores && result.categoryScores.length > 0) {
      console.log("📊 Category Scores:");
      result.categoryScores.forEach((score) => {
        console.log(`\n  ${score.category}: ${score.score}/10`);
        console.log(`  ${score.reasoning}`);
      });
      console.log();
    }

    // Display final results
    console.log("═══════════════════════════════════════════════════");
    console.log(`\n🎯 Final Score: ${result.finalScore}/10`);
    console.log(`📝 Verdict: ${result.verdict}`);

    if (result.finalSummary) {
      console.log(`\n💬 Summary:\n${result.finalSummary}`);
    }

    console.log("\n═══════════════════════════════════════════════════\n");
    console.log("✅ Test completed successfully!");
  } catch (error) {
    console.error("\n❌ Test failed:");
    console.error(error);
    process.exit(1);
  }
}

runTest();
