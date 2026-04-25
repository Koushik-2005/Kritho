import { GoogleGenerativeAI } from "@google/generative-ai";
import { z } from "zod";

import { env } from "@/lib/env";
import type { Difficulty, StudentInsight } from "@/lib/types";

const questionSchema = z.object({
  question: z.string().min(5),
  explanation: z.string().min(3),
  correctAnswer: z.string().min(1),
  options: z.array(z.string().min(1)).length(4),
  difficulty: z.enum(["easy", "medium", "hard"]),
});

const questionArraySchema = z.array(questionSchema).min(1).max(10);

const insightSchema = z.object({
  strengths: z.array(z.string()).default([]),
  weaknesses: z.array(z.string()).default([]),
  suggestions: z.array(z.string()).default([]),
  summary: z.string().default("No summary provided."),
});

function extractJson(text: string): string {
  const fenced = text.match(/```json\s*([\s\S]*?)\s*```/i);
  let payload = "";

  if (fenced?.[1]) {
    payload = fenced[1].trim();
  } else {
    const firstBracket = text.indexOf("[");
    const firstBrace = text.indexOf("{");

    if (firstBracket === -1 && firstBrace === -1) {
      throw new Error("Gemini response did not include JSON payload.");
    }

    if (firstBracket !== -1 && (firstBracket < firstBrace || firstBrace === -1)) {
      payload = text.slice(firstBracket).trim();
    } else {
      payload = text.slice(firstBrace).trim();
    }
  }

  // Sanitize: Replace literal newlines, carriage returns, and tabs with spaces.
  // This prevents 'Bad control character' JSON.parse errors when models generate multi-line strings.
  return payload.replace(/[\n\r\t]/g, " ");
}

function getGeminiModel() {
  if (!env.geminiApiKey) {
    throw new Error("GEMINI_API_KEY is not configured.");
  }

  const client = new GoogleGenerativeAI(env.geminiApiKey);
  return client.getGenerativeModel({ model: env.geminiModel });
}

export async function generateQuestQuestions(params: {
  gradeLabel: string;
  subject: string;
  topic: string;
  difficulty: Difficulty;
  questionCount: 2 | 3 | number;
}) {
  const model = getGeminiModel();

  const prompt = [
    `Generate exactly ${params.questionCount} multiple-choice questions for a ${params.gradeLabel} student.`,
    `Subject: ${params.subject}. Topic: ${params.topic}. Difficulty: ${params.difficulty}.`,
    `Unique seed: ${Date.now()}-${Math.random()}.`,
    "Rules:",
    "1. Each question must have exactly ONE correct answer.",
    "2. Write a short step-by-step explanation in 'explanation' field (max 2 sentences, no newlines).",
    "3. 'correctAnswer' must be the exact string of one of the 4 options.",
    "4. 'options' must be an array of exactly 4 strings, one of which exactly matches 'correctAnswer'.",
    "5. Do NOT label options as 'A', 'B', 'C', 'D'.",
    "6. Output ONLY a valid JSON array. No markdown, no newlines inside string values.",
    `Example: [{"question": "What is 2+2?", "explanation": "Adding 2 and 2 gives 4.", "correctAnswer": "4", "options": ["3", "4", "5", "6"], "difficulty": "${params.difficulty}"}]`,
  ].join("\n");

  const response = await model.generateContent(prompt);
  const text = response.response.text();

  let payload: string;
  try {
    payload = extractJson(text);
  } catch (extractErr) {
    throw new Error(`Could not extract JSON from Gemini response: ${String(extractErr)}. Raw: ${text.slice(0, 200)}`);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(payload);
  } catch (parseErr) {
    throw new Error(`JSON.parse failed: ${String(parseErr)}. Payload: ${payload.slice(0, 200)}`);
  }

  let validated;
  try {
    // Force-normalize the difficulty field before Zod validation.
    // Gemini often returns "Hard" / "Medium" (capitalized) instead of "hard" / "medium".
    // We already know the intended difficulty from params, so we just overwrite it.
    const normalized = Array.isArray(parsed)
      ? (parsed as Record<string, unknown>[]).map(q => ({
          ...q,
          difficulty: params.difficulty, // always lowercase, always correct
        }))
      : parsed;
    validated = questionArraySchema.parse(normalized);
  } catch (zodErr) {
    throw new Error(`Schema validation failed: ${String(zodErr)}`);
  }

  for (const q of validated) {
    if (!q.options.includes(q.correctAnswer)) {
      q.options[Math.floor(Math.random() * 4)] = q.correctAnswer;
    }
  }

  return validated;
}

export async function generateStudentInsight(params: {
  topicScores: Array<{ topic: string; avg_score: number; level: string }>;
  attendanceRate: number;
  focus: { timeSpentMinutes: number; inactiveMinutes: number };
}) {
  const model = getGeminiModel();

  const prompt = [
    "Analyze this student:",
    "- topic scores",
    "- attendance",
    "- focus",
    "Return strengths, weaknesses, and exactly 3 suggestions in JSON.",
    `Topic scores: ${JSON.stringify(params.topicScores)}`,
    `Attendance: ${params.attendanceRate.toFixed(2)}%`,
    `Focus: ${params.focus.timeSpentMinutes} minutes active, ${params.focus.inactiveMinutes} minutes inactive`,
    "Return object fields: strengths (string[]), weaknesses (string[]), suggestions (string[]), summary (string).",
  ].join("\n");

  const response = await model.generateContent(prompt);
  const text = response.response.text();
  const payload = extractJson(text);
  const parsed = JSON.parse(payload);

  return insightSchema.parse(parsed) as StudentInsight;
}