/**
 * curriculum.ts
 * All topic data (intro, concepts, formulas) is sourced from the Supabase
 * `topic` + `subject` tables — NOT from hard-coded local arrays.
 */
import { getSupabaseAdminClient } from "@/lib/supabase/admin";

export interface TopicIntroData {
  subject: string;
  intro: string;
  concepts: string[];
  formulaLabel: string;
}

/**
 * Fetches full curriculum (subjects → topics ordered) from Supabase.
 * Returns an ordered list of subjects, each with ordered topics.
 */
export interface CurriculumSubject {
  subject: string;
  topics: string[];
}

export async function fetchCurriculumFromDB(): Promise<CurriculumSubject[]> {
  const supabase = getSupabaseAdminClient();

  const { data, error } = await supabase
    .from("topic")
    .select("name, order_index, subject:subject_id(name, order_index)")
    .order("order_index", { ascending: true });

  if (error || !data) {
    console.error("fetchCurriculumFromDB error:", error);
    return FALLBACK_CURRICULUM;
  }

  // Group by subject, preserving subject order_index
  const subjectMap = new Map<string, { orderIndex: number; topics: { name: string; orderIndex: number }[] }>();

  for (const row of data) {
    const subjectRow = row.subject as { name: string; order_index: number } | null;
    if (!subjectRow) continue;
    const subName = subjectRow.name;
    const subOrd = subjectRow.order_index ?? 999;
    const topName = row.name;
    const topOrd = row.order_index ?? 999;

    if (!subjectMap.has(subName)) {
      subjectMap.set(subName, { orderIndex: subOrd, topics: [] });
    }
    subjectMap.get(subName)!.topics.push({ name: topName, orderIndex: topOrd });
  }

  // Sort subjects by order_index, then topics within each subject
  return Array.from(subjectMap.entries())
    .sort((a, b) => a[1].orderIndex - b[1].orderIndex)
    .map(([subject, { topics }]) => ({
      subject,
      topics: topics.sort((a, b) => a.orderIndex - b.orderIndex).map(t => t.name),
    }));
}

/**
 * Fetches intro data for a specific topic from Supabase.
 */
export async function fetchTopicIntro(topicName: string): Promise<TopicIntroData> {
  const supabase = getSupabaseAdminClient();

  const { data, error } = await supabase
    .from("topic")
    .select("intro, concepts, formula_label, subject:subject_id(name)")
    .eq("name", topicName)
    .maybeSingle();

  if (error || !data) {
    // Return a safe fallback if topic not found in DB
    return {
      subject: "General",
      intro: `Welcome to the ${topicName} quest. Read the questions carefully and select the best answer.`,
      concepts: [],
      formulaLabel: "Key Concepts",
    };
  }

  const subjectRow = data.subject as { name: string } | null;

  return {
    subject: subjectRow?.name ?? "General",
    intro: String(data.intro ?? ""),
    concepts: Array.isArray(data.concepts) ? (data.concepts as string[]) : [],
    formulaLabel: String(data.formula_label ?? "Key Concepts"),
  };
}

// ── Fallback curriculum used only if Supabase is unreachable ─────────────────
const FALLBACK_CURRICULUM: CurriculumSubject[] = [
  { subject: "Mathematics",   topics: ["Algebra", "Geometry", "Trigonometry", "Statistics", "Calculus"] },
  { subject: "Physics",       topics: ["Motion", "Electricity", "Magnetism", "Optics", "Thermodynamics"] },
  { subject: "Social Studies", topics: ["History", "Geography", "Civics", "Economics", "Sociology"] },
];

/** Lightweight sync helper — subject lookup for a topic name from fallback. */
export function getSubjectForTopic(topicName: string): string {
  for (const entry of FALLBACK_CURRICULUM) {
    if (entry.topics.includes(topicName)) return entry.subject;
  }
  return "General Curriculum";
}
