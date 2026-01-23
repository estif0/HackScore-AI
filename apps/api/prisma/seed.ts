import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";
import "dotenv/config";

const pool = new pg.Pool({
	connectionString: process.env.DATABASE_URL,
});

const adapter = new PrismaPg(pool);

const prisma = new PrismaClient({
	adapter,
});

async function main() {
	console.log("🌱 Seeding database...");

	// Create demo users
	const demoUser = await prisma.user.upsert({
		where: { email: "demo@hackscore.ai" },
		update: {},
		create: {
			email: "demo@hackscore.ai",
			authProvider: "email",
		},
	});

	const testUser = await prisma.user.upsert({
		where: { email: "test@hackscore.ai" },
		update: {},
		create: {
			email: "test@hackscore.ai",
			authProvider: "google",
		},
	});

	console.log("✅ Created users:", {
		demoUser: demoUser.email,
		testUser: testUser.email,
	});

	// Create a sample completed evaluation
	const completedChat = await prisma.chatSession.create({
		data: {
			userId: demoUser.id,
			title: "AI-Powered Mental Health Chatbot",
			status: "completed",
			finalScore: 7.8,
			verdict: "Promising but Needs Work",
		},
	});

	// Add messages to the completed chat
	await prisma.message.createMany({
		data: [
			{
				chatSessionId: completedChat.id,
				role: "user",
				subtype: "submission",
				content: {
					description:
						"An AI chatbot that provides mental health support using empathetic conversation and CBT techniques.",
					readme: "Built with GPT-4 and React. Focuses on accessibility and privacy.",
				},
			},
			{
				chatSessionId: completedChat.id,
				role: "agent",
				subtype: "system",
				content: {
					message: "Analysis started",
				},
			},
			{
				chatSessionId: completedChat.id,
				role: "agent",
				subtype: "rubric_score",
				content: {
					category: "Innovation",
					score: 7,
					reasoning:
						"Mental health chatbots exist, but the focus on CBT techniques and accessibility is notable. Not groundbreaking but addresses a real need.",
				},
			},
			{
				chatSessionId: completedChat.id,
				role: "agent",
				subtype: "rubric_score",
				content: {
					category: "Technical Complexity",
					score: 8,
					reasoning:
						"Integrating GPT-4 with CBT frameworks requires careful prompt engineering. Privacy considerations add complexity.",
				},
			},
			{
				chatSessionId: completedChat.id,
				role: "agent",
				subtype: "rubric_score",
				content: {
					category: "Practical Impact",
					score: 9,
					reasoning:
						"Mental health is a critical issue with limited access to care. This could help many people who need support.",
				},
			},
			{
				chatSessionId: completedChat.id,
				role: "agent",
				subtype: "rubric_score",
				content: {
					category: "Clarity & Presentation",
					score: 7,
					reasoning:
						"Clear problem statement and solution, but could use more detail on the CBT implementation and privacy measures.",
				},
			},
			{
				chatSessionId: completedChat.id,
				role: "agent",
				subtype: "rubric_score",
				content: {
					category: "Feasibility",
					score: 8,
					reasoning:
						"GPT-4 API is readily available, React is well-documented. Main challenges are ethical considerations and user safety measures.",
				},
			},
			{
				chatSessionId: completedChat.id,
				role: "agent",
				subtype: "final_verdict",
				content: {
					finalScore: 7.8,
					verdict: "Promising but Needs Work",
					summary:
						"This project addresses a significant real-world problem with a feasible technical approach. The focus on accessibility and privacy is commendable. To strengthen this submission, provide more detail on how CBT techniques are implemented, what safety measures are in place, and how the chatbot handles crisis situations. Consider adding evaluation metrics to measure effectiveness.",
				},
			},
		],
	});

	console.log("✅ Created sample chat session:", completedChat.title);

	// Create an in-progress evaluation
	const inProgressChat = await prisma.chatSession.create({
		data: {
			userId: demoUser.id,
			title: "Blockchain-Based Supply Chain Tracker",
			status: "evaluating",
		},
	});

	await prisma.message.create({
		data: {
			chatSessionId: inProgressChat.id,
			role: "user",
			subtype: "submission",
			content: {
				description:
					"A blockchain solution for tracking products through the supply chain with full transparency.",
				readme: "Uses Ethereum smart contracts and IPFS for document storage.",
			},
		},
	});

	console.log("✅ Created in-progress chat session:", inProgressChat.title);

	// Create sample uploaded file
	await prisma.uploadedFile.create({
		data: {
			chatSessionId: completedChat.id,
			filename: "architecture-diagram.md",
			mimeType: "text/markdown",
			storageUrl: "/uploads/demo/architecture-diagram.md",
			extractedText:
				"# System Architecture\n\nThe chatbot uses a three-tier architecture:\n1. Frontend (React)\n2. Backend API (Node.js)\n3. GPT-4 Integration Layer",
		},
	});

	console.log("✅ Created sample uploaded file");

	console.log("🎉 Seeding completed successfully!");
}

main()
	.catch((e) => {
		console.error("❌ Seeding failed:", e);
		process.exit(1);
	})
	.finally(async () => {
		await prisma.$disconnect();
	});
