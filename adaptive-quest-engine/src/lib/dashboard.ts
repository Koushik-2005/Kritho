import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";

interface StudentQuest {
  id: number;
  title: string;
  topic: string;
  type: "remedial" | "practice" | "boss";
  status: "locked" | "active" | "completed";
  xp_reward: number;
}

interface TopicPerformance {
  topic: string;
  avg_score: number;
  level: "weak" | "medium" | "strong";
}

interface Progress {
  xp: number;
  level: number;
  streak_days: number;
  last_active: string | null;
}

interface FocusSummary {
  timeSpentMinutes: number;
  inactiveMinutes: number;
}

export interface StudentDashboardData {
  progress: Progress;
  activeQuests: StudentQuest[];
  topicPerformance: TopicPerformance[];
  focusSummary: FocusSummary;
}

// CURRICULUM is now sourced from Supabase subject+topic tables.
// A static fallback is kept only for API routes that need synchronous access.
export const CURRICULUM_FALLBACK = [
  { subject: "Mathematics",   topics: ["Algebra", "Geometry", "Trigonometry", "Statistics", "Calculus"] },
  { subject: "Physics",       topics: ["Motion", "Electricity", "Magnetism", "Optics", "Thermodynamics"] },
  { subject: "Social Studies", topics: ["History", "Geography", "Civics", "Economics", "Sociology"] },
];

// Keep CURRICULUM as alias for backward compat with any other imports
export const CURRICULUM = CURRICULUM_FALLBACK;

export interface QuestNode {
  id: number;
  level: number; // 1, 2, or 3
  title: string;
  status: "locked" | "active" | "completed";
  xp_reward: number;
}

export interface TopicCurriculum {
  topic: string;
  levels: QuestNode[];
  completedLevelsCount: number;
}

export interface SubjectCurriculum {
  subject: string;
  topics: TopicCurriculum[];
  totalSubjectXp: number;
}

export interface StudentDashboardData {
  progress: Progress;
  curriculum: SubjectCurriculum[];
  topicPerformance: TopicPerformance[];
  focusSummary: FocusSummary;
  debug_error?: string | null;
}

// Parent interface also needs curriculum update if needed, but let's stick to Student for now.
export interface ParentChildSnapshot {
  studentId: number;
  username: string;
  attendance: {
    present: number;
    absent: number;
    late: number;
    rate: number;
  };
  grades: Array<{ title: string; percentage: number }>;
  progress: Progress;
  topicPerformance: TopicPerformance[];
  focus: FocusSummary;
  insight: {
    summary: string;
    suggestions: string;
    generatedAt: string;
  } | null;
}

export interface ParentDashboardData {
  children: ParentChildSnapshot[];
}

function asNumber(value: unknown): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export async function getStudentDashboardData(
  studentId: number,
): Promise<StudentDashboardData> {
  const supabase = getSupabaseAdminClient();

  const [progressResult, questResult, performanceResult, focusResult] =
    await Promise.all([
      supabase
        .from("student_progress")
        .select("xp, level, streak_days, last_active")
        .eq("student_id", studentId)
        .maybeSingle(),
      supabase
        .from("quest")
        .select("id, title, topic, type, status, xp_reward")
        .eq("student_id", studentId)
        .order("id", { ascending: true })
        .limit(200), // Handle larger curriculum
      supabase
        .from("topic_performance")
        .select("topic, avg_score, level")
        .eq("student_id", studentId)
        .order("avg_score", { ascending: true })
        .limit(8),
      supabase
        .from("activity_log")
        .select("time_spent_minutes, inactive_minutes")
        .eq("student_id", studentId)
        .order("date", { ascending: false })
        .limit(7),
    ]);

  // Fetch curriculum from Supabase (subjects + topics ordered by order_index)
  const curriculumDbResult = await supabase
    .from("topic")
    .select("name, order_index, subject:subject_id(name, order_index)")
    .order("order_index", { ascending: true });

  let dbCurriculum: Array<{ subject: string; topics: string[] }> = [];

  if (!curriculumDbResult.error && curriculumDbResult.data?.length) {
    const subjectMap = new Map<string, { orderIndex: number; topics: { name: string; orderIndex: number }[] }>();
    for (const row of curriculumDbResult.data) {
      const subjectRow = row.subject as { name: string; order_index: number } | null;
      if (!subjectRow) continue;
      const subName = subjectRow.name;
      const subOrd = subjectRow.order_index ?? 999;
      if (!subjectMap.has(subName)) subjectMap.set(subName, { orderIndex: subOrd, topics: [] });
      subjectMap.get(subName)!.topics.push({ name: row.name, orderIndex: row.order_index ?? 999 });
    }
    dbCurriculum = Array.from(subjectMap.entries())
      .sort((a, b) => a[1].orderIndex - b[1].orderIndex)
      .map(([subject, { topics }]) => ({
        subject,
        topics: topics.sort((a, b) => a.orderIndex - b.orderIndex).map(t => t.name),
      }));
  }

  // Fall back to hardcoded list if DB has no curriculum yet
  const activeCurriculum = dbCurriculum.length > 0 ? dbCurriculum : CURRICULUM_FALLBACK;

  let allQuests = questResult.data || [];

  // Reconcile and ensure quest rows exist for every topic in the curriculum
  const initData: any[] = [];
  const requiredTopics = activeCurriculum.flatMap(s => s.topics);
  
  for (const topic of requiredTopics) {
    const topicQuests = allQuests.filter(q => q.topic === topic).sort((a, b) => a.id - b.id);
    
    // If the topic is missing quests, inject up to 3 levels
    for (let levelIndex = 0; levelIndex < 3; levelIndex++) {
      if (!topicQuests[levelIndex]) {
        const typeStr = levelIndex === 0 ? "practice" : levelIndex === 1 ? "practice" : "boss";
        const titleStr = levelIndex === 0 ? `Level 1: ${topic} Explorer` : levelIndex === 1 ? `Level 2: ${topic} Practitioner` : `Level 3: ${topic} Master`;
        const initialStatus = levelIndex === 0 ? "active" : "locked";
        const xp = levelIndex === 0 ? 10 : levelIndex === 1 ? 25 : 50;
        
        initData.push({
          student_id: studentId,
          topic,
          title: titleStr,
          type: typeStr,
          status: initialStatus,
          xp_reward: xp
        });
      }
    }
  }

  let debugError: string | null = null;
  if (initData.length > 0) {
    // Insert in batches to avoid hitting request size limits
    const BATCH = 45; // 15 topics × 3 levels
    for (let i = 0; i < initData.length; i += BATCH) {
      const batch = initData.slice(i, i + BATCH);
      const insertResult = await supabase.from("quest").insert(batch);
      if (insertResult.error) {
        console.error("FAILED TO SEED QUESTS (batch):", insertResult.error.message, JSON.stringify(batch[0]));
        debugError = insertResult.error.message;
        break;
      }
    }
    // Re-fetch after seeding
    const freshQuestResult = await supabase
      .from("quest")
      .select("id, title, topic, type, status, xp_reward")
      .eq("student_id", studentId)
      .order("id", { ascending: true })
      .limit(200);
    allQuests = freshQuestResult.data || [];
  }

  const focusRows = (focusResult.data ?? []) as Array<{
    time_spent_minutes: number | null;
    inactive_minutes: number | null;
  }>;

  const focusSummary = focusRows.reduce(
    (acc, row) => {
      acc.timeSpentMinutes += asNumber(row.time_spent_minutes);
      acc.inactiveMinutes += asNumber(row.inactive_minutes);
      return acc;
    },
    { timeSpentMinutes: 0, inactiveMinutes: 0 },
  );

  const progressData = progressResult.data as {
    xp: number | null;
    level: number | null;
    streak_days: number | null;
    last_active: string | null;
  } | null;

  // Build the curriculum structure from the live DB curriculum
  const curriculum: SubjectCurriculum[] = activeCurriculum.map(sub => {
    let totalSubjectXp = 0;

    const mappedTopics = sub.topics.map(targetTopic => {
      // Find legacy or new quests, guarantee exactly 3 levels returned
      const matchingQuests = allQuests.filter(q => q.topic === targetTopic).sort((a, b) => a.id - b.id);
      
      const mappedLevels: QuestNode[] = matchingQuests.slice(0, 3).map((quest, idx) => {
        let assignedStatus = (quest.status ?? "locked") as "locked" | "active" | "completed";
        
        // STRICT RULE: All Level 1 of every topic must be unlocked by default.
        // This dynamically hotfixes legacy database rows where Level 1 was inserted as "locked"
        if (idx === 0 && assignedStatus === "locked") {
          assignedStatus = "active";
        }

        const xp = asNumber(quest.xp_reward);
        if (assignedStatus === "completed") {
            totalSubjectXp += xp;
        }

        // Clean up legacy titles like "Level 4: Basic Shapes", replace with correct strict Level 1/2/3.
        const originalTitle = String(quest.title ?? `Level ${idx + 1}`);
        const cleanedTitle = originalTitle.replace(/Level \d+:/i, `Level ${idx + 1}:`);

        return {
          id: asNumber(quest.id),
          level: idx + 1,
          title: cleanedTitle,
          status: assignedStatus,
          xp_reward: xp
        };
      });
      
      return {
        topic: targetTopic,
        levels: mappedLevels,
        completedLevelsCount: mappedLevels.filter(l => l.status === "completed").length
      };
    });

    return {
      subject: sub.subject,
      topics: mappedTopics,
      totalSubjectXp
    };
  });

  const topicPerformance = ((performanceResult.data ?? []) as Array<{
    topic: string | null;
    avg_score: number | null;
    level: "weak" | "medium" | "strong" | null;
  }>).map((row) => ({
    topic: String(row.topic ?? "General"),
    avg_score: asNumber(row.avg_score),
    level: (row.level ?? "medium") as "weak" | "medium" | "strong",
  }));

  return {
    progress: {
      xp: asNumber(progressData?.xp),
      level: Math.max(1, asNumber(progressData?.level) || 1),
      streak_days: asNumber(progressData?.streak_days),
      last_active: (progressData?.last_active as string | null | undefined) ?? null,
    },
    curriculum,
    topicPerformance,
    focusSummary,
    debug_error: debugError,
  };
}

export async function getParentDashboardData(
  parentId: number,
): Promise<ParentDashboardData> {
  const supabase = getSupabaseAdminClient();

  const linksResult = await supabase
    .from("parent_student_link")
    .select("student_id")
    .eq("parent_id", parentId);

  const linkRows = (linksResult.data ?? []) as Array<{ student_id: number | null }>;

  const studentIds = Array.from(
    new Set(linkRows.map((row) => asNumber(row.student_id))),
  ).filter((id) => id > 0);

  if (studentIds.length === 0) {
    return { children: [] };
  }

  const [studentsResult, attendanceResult, gradeResult, performanceResult, focusResult, insightResult, progressResult] =
    await Promise.all([
      supabase
        .from("user")
        .select("id, username")
        .in("id", studentIds)
        .eq("role", "student"),
      supabase
        .from("attendance")
        .select("student_id, status")
        .in("student_id", studentIds),
      supabase
        .from("assignment_submission")
        .select("student_id:user_id, percentage, assignment(title)")
        .in("user_id", studentIds)
        .order("id", { ascending: false })
        .limit(100),
      supabase
        .from("topic_performance")
        .select("student_id, topic, avg_score, level")
        .in("student_id", studentIds),
      supabase
        .from("activity_log")
        .select("student_id, time_spent_minutes, inactive_minutes")
        .in("student_id", studentIds),
      supabase
        .from("ai_insights")
        .select("student_id, summary, suggestions, generated_at")
        .in("student_id", studentIds)
        .order("generated_at", { ascending: false }),
      supabase
        .from("student_progress")
        .select("student_id, xp, level, streak_days, last_active")
        .in("student_id", studentIds),
    ]);

  const studentsRows = (studentsResult.data ?? []) as Array<{
    id: number | null;
    username: string | null;
  }>;

  const attendanceRowsAll = (attendanceResult.data ?? []) as Array<{
    student_id: number | null;
    status: string | null;
  }>;

  const gradeRows = (gradeResult.data ?? []) as Array<{
    student_id: number | null;
    percentage: number | null;
    assignment: { title?: string } | null;
  }>;

  const performanceRows = (performanceResult.data ?? []) as Array<{
    student_id: number | null;
    topic: string | null;
    avg_score: number | null;
    level: "weak" | "medium" | "strong" | null;
  }>;

  const focusRowsAll = (focusResult.data ?? []) as Array<{
    student_id: number | null;
    time_spent_minutes: number | null;
    inactive_minutes: number | null;
  }>;

  const insightRows = (insightResult.data ?? []) as Array<{
    student_id: number | null;
    summary: string | null;
    suggestions: string | null;
    generated_at: string | null;
  }>;

  const progressRows = (progressResult?.data ?? []) as Array<{
    student_id: number | null;
    xp: number | null;
    level: number | null;
    streak_days: number | null;
    last_active: string | null;
  }>;

  const children = studentsRows.map((student) => {
    const currentStudentId = asNumber(student.id);

    const attendanceRows = attendanceRowsAll.filter(
      (row) => asNumber(row.student_id) === currentStudentId,
    );

    const present = attendanceRows.filter((row) => row.status === "PRESENT").length;
    const late = attendanceRows.filter((row) => row.status === "LATE").length;
    const absent = attendanceRows.filter((row) => row.status === "ABSENT").length;
    const attendanceRate =
      attendanceRows.length === 0
        ? 0
        : Number((((present + late * 0.7) / attendanceRows.length) * 100).toFixed(1));

    const grades = gradeRows
      .filter((row) => asNumber(row.student_id) === currentStudentId)
      .slice(0, 8)
      .map((row) => {
        return {
          title: row.assignment?.title ?? "Assignment",
          percentage: asNumber(row.percentage),
        };
      });

    const topicPerformance = performanceRows
      .filter((row) => asNumber(row.student_id) === currentStudentId)
      .map((row) => ({
        topic: String(row.topic ?? "General"),
        avg_score: asNumber(row.avg_score),
        level: (row.level ?? "medium") as "weak" | "medium" | "strong",
      }));

    const focusRows = focusRowsAll.filter(
      (row) => asNumber(row.student_id) === currentStudentId,
    );

    const focus = focusRows.reduce(
      (acc, row) => {
        acc.timeSpentMinutes += asNumber(row.time_spent_minutes);
        acc.inactiveMinutes += asNumber(row.inactive_minutes);
        return acc;
      },
      { timeSpentMinutes: 0, inactiveMinutes: 0 },
    );

    const insight = insightRows.find(
      (row) => asNumber(row.student_id) === currentStudentId,
    );

    const progressMatch = progressRows?.find(
      (row) => asNumber(row.student_id) === currentStudentId,
    ) || ({} as any);
    
    const progress = {
      xp: asNumber(progressMatch.xp),
      level: Math.max(1, asNumber(progressMatch.level) || 1),
      streak_days: asNumber(progressMatch.streak_days),
      last_active: (progressMatch.last_active as string | null | undefined) ?? null,
    };

    return {
      studentId: currentStudentId,
      username: String(student.username ?? "Student"),
      attendance: {
        present,
        absent,
        late,
        rate: attendanceRate,
      },
      progress,
      grades,
      topicPerformance,
      focus,
      insight: insight
        ? {
            summary: String(insight.summary ?? ""),
            suggestions: String(insight.suggestions ?? ""),
            generatedAt: String(insight.generated_at ?? ""),
          }
        : null,
    };
  });

  return { children };
}