# Phase 4 Quick Start Guide

## Prerequisites

Before testing the agent system, ensure you have:

1. ✅ **OpenAI API Key** - Get one from [OpenAI Platform](https://platform.openai.com/)
2. ✅ **Node.js** - Version 18 or higher
3. ✅ **pnpm** - Package manager (install with `npm install -g pnpm`)

## Setup Steps

### 1. Install Dependencies

```bash
# From project root
pnpm install
```

### 2. Configure Environment

```bash
# Navigate to API directory
cd apps/api

# Copy example environment file
cp ../../.env.example .env

# Edit .env and add your OpenAI API key
# Required: OPENAI_API_KEY=sk-...
```

### 3. Run the Test

```bash
# Test the evaluation system
pnpm test:eval
```

## Expected Output

If everything is working correctly, you should see:

```
🧪 Testing HackScore-AI Evaluation System

📦 Assembling submission context...
✅ Submission context assembled

🚀 Running evaluation...
============================================================
📥 Ingesting submission...
📚 Retrieving rubric...
⚖️ Evaluating categories...
🎯 Aggregating results...
✅ Evaluation complete!
============================================================

📊 EVALUATION RESULTS:

Category Scores:

  Innovation: 9/10
  └─ Highly original approach using multi-agent AI system with LangGraph...

  Technical Complexity: 8/10
  └─ Strong technical implementation with proper architecture...

  Practical Impact: 8/10
  └─ Solves a real problem for hackathon teams...

  Clarity & Presentation: 9/10
  └─ Excellent documentation and clear explanation...

  Feasibility: 8/10
  └─ Well-scoped project with realistic implementation plan...

============================================================

🎯 Final Score: 8.4/10
📋 Verdict: Strong Candidate

💬 Summary:
This project demonstrates excellent innovation in applying multi-agent AI
to hackathon judging. The technical implementation is solid with good
architecture choices. The practical impact is clear and the presentation
is well-structured. Overall, a strong candidate ready for demo day.

============================================================

✅ Test completed successfully!
```

## What the Test Does

1. **Loads a sample submission** - Real project description of HackScore-AI
2. **Assembles context** - Merges description, README, and code snippets
3. **Runs evaluation pipeline**:
   - Ingests and parses submission
   - Retrieves judging rubric
   - Evaluates 5 categories in parallel
   - Aggregates results
4. **Displays complete results** - Scores, reasoning, verdict, and summary

## Troubleshooting

### Error: "OPENAI_API_KEY is required"

**Solution:** Add your OpenAI API key to `.env` file:

```bash
OPENAI_API_KEY=sk-your-actual-key-here
```

### Error: "Could not load judging rubric"

**Solution:** Verify the rubric file exists:

```bash
ls apps/api/src/knowledge/rubric.txt
```

### Error: "Cannot find module"

**Solution:** Rebuild the project:

```bash
pnpm install
pnpm build
```

### Evaluation takes too long (>30 seconds)

**Possible causes:**

- OpenAI API quota limits
- Network latency
- Very long submission text

**Solution:**

- Check your API quota
- Shorten the test submission
- Use GPT-4o-mini for faster results (edit `config/llm.ts`)

### Scores seem random or inconsistent

**Solution:** Lower the temperature in `apps/api/src/config/llm.ts`:

```typescript
temperature: 0.1, // Very deterministic
```

## Customizing the Test

### Test Your Own Submission

Edit `apps/api/src/test-evaluation.ts`:

```typescript
const sampleInput = {
  descriptionText: `
Your project description here...
  `,
  readmeText: `
# Your Project README
...
  `,
  codeSnippetsText: `
// Your code samples
  `,
};
```

Then run:

```bash
pnpm test:eval
```

### Test Different Scenarios

Create multiple test cases:

```typescript
// apps/api/src/test-evaluation.ts
const testCases = [
  {
    name: "Strong Project",
    input: { descriptionText: "..." },
  },
  {
    name: "Weak Project",
    input: { descriptionText: "..." },
  },
];

for (const testCase of testCases) {
  console.log(`\nTesting: ${testCase.name}`);
  const result = await runEvaluation(assembleSubmissionContext(testCase.input));
  console.log(result);
}
```

## Integration with API (Next Steps)

Once Phase 3 (Backend API) is complete, the agent system will be integrated like this:

```typescript
// apps/api/src/routes/evaluate.ts
import { runEvaluation } from "../agents";

router.post("/evaluate", async (req, res) => {
  try {
    const submission = assembleSubmissionContext(req.body);
    const result = await runEvaluation(submission);
    res.json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});
```

## Performance Tips

1. **Use caching** - Cache rubric loading (already implemented)
2. **Parallel execution** - Category agents run in parallel (already implemented)
3. **Token optimization** - Text truncation prevents excessive tokens
4. **Model selection** - Use GPT-4o-mini for faster, cheaper evaluations

## Cost Estimation

Per evaluation (approximate):

- **Input tokens:** ~2,000 (rubric + submission)
- **Output tokens:** ~1,500 (5 agents + aggregation)
- **Cost:** ~$0.03 - $0.05 per evaluation (GPT-4o)
- **Time:** 10-15 seconds

For 100 evaluations: ~$3-5

## API Rate Limits

OpenAI free tier:

- **RPM (Requests Per Minute):** 3
- **TPM (Tokens Per Minute):** 40,000

Paid tier (Tier 1):

- **RPM:** 500
- **TPM:** 200,000

**Note:** Phase 6 will add rate limiting to prevent quota exhaustion.

## Next Steps

✅ **Phase 4 Complete** - Agent system is ready

**Waiting for:**

- Phase 3: Backend API endpoints (being done by friends)

**Can start independently:**

- Phase 5: Frontend Core
- Phase 7: File Upload (partial)

**Depends on Phase 3:**

- Phase 6: Real-Time Streaming (SSE integration)
- Phase 8: Integration & Testing

## Documentation

For more details, see:

- [Agent System README](../apps/api/src/agents/README.md)
- [Phase 4 Summary](./phase-4-summary.md)
- [Project Overview](./project-overview.md)
- [Steps Tracker](./steps.md)

## Support

If you encounter issues:

1. Check this guide's troubleshooting section
2. Review the agent README
3. Check environment variables
4. Verify OpenAI API key is valid

---

**Ready to test?** Run `pnpm test:eval` from `apps/api/` 🚀
