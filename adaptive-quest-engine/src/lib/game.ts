import type { Difficulty, PerformanceLevel, QuestType } from "@/lib/types";

export function levelToDifficulty(level: PerformanceLevel): Difficulty {
  if (level === "weak") {
    return "easy";
  }

  if (level === "strong") {
    return "hard";
  }

  return "medium";
}

export function degradeDifficulty(difficulty: Difficulty): Difficulty {
  if (difficulty === "hard") {
    return "medium";
  }

  return "easy";
}

export function percentageToLevel(percentage: number): PerformanceLevel {
  if (percentage < 50) {
    return "weak";
  }

  if (percentage <= 75) {
    return "medium";
  }

  return "strong";
}

export function levelToQuestType(level: PerformanceLevel): QuestType {
  if (level === "weak") {
    return "remedial";
  }

  if (level === "strong") {
    return "boss";
  }

  return "practice";
}

export function getQuestTitle(topic: string, questType: QuestType): string {
  const normalizedTopic = topic.trim() || "Core Topic";

  if (questType === "remedial") {
    return `Repair Mission: ${normalizedTopic} Relay`;
  }

  if (questType === "boss") {
    return `Boss Arena: Conquer ${normalizedTopic}`;
  }

  return `Field Drill: Master ${normalizedTopic}`;
}

export function calculateNextStreak(
  previousLastActive: string | null,
  previousStreak: number,
  nowDate: Date,
): number {
  if (!previousLastActive) {
    return 1;
  }

  const nowStr = nowDate.toISOString().slice(0, 10);
  if (previousLastActive === nowStr) {
    return previousStreak; // Already logged today
  }

  const prevParts = previousLastActive.split("-").map(Number);
  const prevDate = new Date(Date.UTC(prevParts[0], prevParts[1] - 1, prevParts[2]));
  const currDate = new Date(Date.UTC(nowDate.getUTCFullYear(), nowDate.getUTCMonth(), nowDate.getUTCDate()));

  const diffMs = currDate.getTime() - prevDate.getTime();
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 1) {
    return previousStreak + 1;
  }

  return 1;
}

export function normalizeXpToLevel(xp: number): number {
  return Math.max(1, Math.floor(xp / 100) + 1);
}