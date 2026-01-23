/**
 * Database Service Layer
 * Provides CRUD operations for all database entities
 */

import { prisma } from "../lib/prisma.js";
import type {
	User,
	ChatSession,
	Message,
	UploadedFile,
} from "@hackscore/shared";

// ============================================
// USER OPERATIONS
// ============================================

/**
 * Create a new user
 */
export async function createUser(data: {
	email: string;
	authProvider: string;
}): Promise<User> {
	return await prisma.user.create({
		data,
	});
}

/**
 * Find user by ID
 */
export async function findUserById(id: string): Promise<User | null> {
	return await prisma.user.findUnique({
		where: { id },
	});
}

/**
 * Find user by email
 */
export async function findUserByEmail(email: string): Promise<User | null> {
	return await prisma.user.findUnique({
		where: { email },
	});
}

/**
 * Update user
 */
export async function updateUser(
	id: string,
	data: Partial<Omit<User, "id" | "createdAt">>,
): Promise<User> {
	return await prisma.user.update({
		where: { id },
		data,
	});
}

// ============================================
// CHAT SESSION OPERATIONS
// ============================================

/**
 * Create a new chat session
 */
export async function createChatSession(data: {
	userId: string;
	title: string;
}): Promise<ChatSession> {
	return (await prisma.chatSession.create({
		data: {
			...data,
			status: "evaluating",
		},
	})) as ChatSession;
}

/**
 * Find chat session by ID
 */
export async function findChatSessionById(
	id: string,
): Promise<ChatSession | null> {
	return (await prisma.chatSession.findUnique({
		where: { id },
	})) as ChatSession | null;
}

/**
 * Find all chat sessions for a user
 */
export async function findChatSessionsByUserId(
	userId: string,
): Promise<ChatSession[]> {
	return (await prisma.chatSession.findMany({
		where: { userId },
		orderBy: { createdAt: "desc" },
	})) as ChatSession[];
}

/**
 * Update chat session
 */
export async function updateChatSession(
	id: string,
	data: Partial<Omit<ChatSession, "id" | "userId" | "createdAt">>,
): Promise<ChatSession> {
	return (await prisma.chatSession.update({
		where: { id },
		data,
	})) as ChatSession;
}

/**
 * Mark chat session as completed
 */
export async function completeChatSession(
	id: string,
	finalScore: number,
	verdict: string,
): Promise<ChatSession> {
	return (await prisma.chatSession.update({
		where: { id },
		data: {
			status: "completed",
			finalScore,
			verdict,
		},
	})) as ChatSession;
}

/**
 * Delete chat session
 */
export async function deleteChatSession(id: string): Promise<void> {
	await prisma.chatSession.delete({
		where: { id },
	});
}

// ============================================
// MESSAGE OPERATIONS
// ============================================

/**
 * Create a new message
 */
export async function createMessage(data: {
	chatSessionId: string;
	role: "user" | "agent";
	subtype: "submission" | "rubric_score" | "final_verdict" | "system";
	content: unknown;
}): Promise<Message> {
	return (await prisma.message.create({
		data: {
			...data,
			content: data.content as any, // Prisma handles JSON type
		},
	})) as Message;
}

/**
 * Find all messages for a chat session
 */
export async function findMessagesByChatSessionId(
	chatSessionId: string,
): Promise<Message[]> {
	return (await prisma.message.findMany({
		where: { chatSessionId },
		orderBy: { createdAt: "asc" },
	})) as Message[];
}

/**
 * Find message by ID
 */
export async function findMessageById(id: string): Promise<Message | null> {
	return (await prisma.message.findUnique({
		where: { id },
	})) as Message | null;
}

/**
 * Delete message
 */
export async function deleteMessage(id: string): Promise<void> {
	await prisma.message.delete({
		where: { id },
	});
}

// ============================================
// UPLOADED FILE OPERATIONS
// ============================================

/**
 * Create a new uploaded file record
 */
export async function createUploadedFile(data: {
	chatSessionId: string;
	filename: string;
	mimeType: string;
	storageUrl: string;
	extractedText: string;
}): Promise<UploadedFile> {
	return await prisma.uploadedFile.create({
		data,
	});
}

/**
 * Find all files for a chat session
 */
export async function findFilesByChatSessionId(
	chatSessionId: string,
): Promise<UploadedFile[]> {
	return await prisma.uploadedFile.findMany({
		where: { chatSessionId },
		orderBy: { createdAt: "asc" },
	});
}

/**
 * Find file by ID
 */
export async function findFileById(id: string): Promise<UploadedFile | null> {
	return await prisma.uploadedFile.findUnique({
		where: { id },
	});
}

/**
 * Delete file
 */
export async function deleteFile(id: string): Promise<void> {
	await prisma.uploadedFile.delete({
		where: { id },
	});
}

/**
 * Delete all files for a chat session
 */
export async function deleteFilesByChatSessionId(
	chatSessionId: string,
): Promise<void> {
	await prisma.uploadedFile.deleteMany({
		where: { chatSessionId },
	});
}

// ============================================
// UTILITY OPERATIONS
// ============================================

/**
 * Get chat session with all related data (messages and files)
 */
export async function getChatSessionWithRelations(id: string) {
	return await prisma.chatSession.findUnique({
		where: { id },
		include: {
			messages: {
				orderBy: { createdAt: "asc" },
			},
			uploadedFiles: {
				orderBy: { createdAt: "asc" },
			},
		},
	});
}

/**
 * Check if user owns chat session
 */
export async function userOwnsChatSession(
	userId: string,
	chatSessionId: string,
): Promise<boolean> {
	const session = await prisma.chatSession.findFirst({
		where: {
			id: chatSessionId,
			userId,
		},
	});
	return session !== null;
}

/**
 * Count user's chat sessions
 */
export async function countUserChatSessions(userId: string): Promise<number> {
	return await prisma.chatSession.count({
		where: { userId },
	});
}
