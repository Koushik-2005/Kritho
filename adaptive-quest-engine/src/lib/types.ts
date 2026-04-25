export type UserRole = "student" | "parent";

export type AttendanceStatus = "PRESENT" | "ABSENT" | "LATE";

export type PerformanceLevel = "weak" | "medium" | "strong";

export type QuestType = "remedial" | "practice" | "boss";

export type QuestStatus = "locked" | "active" | "completed";

export type Difficulty = "easy" | "medium" | "hard";

export interface GeneratedQuestion {
  question: string;
  difficulty: Difficulty;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface SessionProfile {
  authUserId: string;
  appUserId: number;
  role: UserRole;
  email: string | null;
}

export interface StudentInsight {
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  summary: string;
}