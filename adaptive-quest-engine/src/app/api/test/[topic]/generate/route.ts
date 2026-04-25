import { NextResponse } from "next/server";

import { generateQuestQuestions } from "@/lib/gemini";
import { getSubjectForTopic } from "@/lib/curriculum";
import { getSessionProfile } from "@/lib/session";

export async function POST(
  _request: Request,
  context: { params: Promise<{ topic: string }> },
) {
  const profile = await getSessionProfile();

  if (!profile || profile.role !== "student") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const params = await context.params;
  const topic = decodeURIComponent(params.topic);

  // Verify topic exists using the static fallback list
  const allTopics = [
    "Algebra","Geometry","Trigonometry","Statistics","Calculus",
    "Motion","Electricity","Magnetism","Optics","Thermodynamics",
    "History","Geography","Civics","Economics","Sociology",
  ];
  if (!allTopics.includes(topic)) {
    return NextResponse.json({ error: `Unknown topic: ${topic}` }, { status: 400 });
  }

  const subject = getSubjectForTopic(topic);

  // Generate 3 questions per difficulty — staggered to avoid duplicate seeds
  let easyQuestions, mediumQuestions, hardQuestions;
  try {
    easyQuestions = await generateQuestQuestions({
      gradeLabel: "Class 10", subject, topic, difficulty: "easy", questionCount: 3,
    });
  } catch (e) {
    console.error("[Test Generate] easy failed:", e);
    return NextResponse.json({ error: `Failed to generate easy questions: ${String(e)}` }, { status: 500 });
  }

  try {
    mediumQuestions = await generateQuestQuestions({
      gradeLabel: "Class 10", subject, topic, difficulty: "medium", questionCount: 3,
    });
  } catch (e) {
    console.error("[Test Generate] medium failed:", e);
    return NextResponse.json({ error: `Failed to generate medium questions: ${String(e)}` }, { status: 500 });
  }

  try {
    hardQuestions = await generateQuestQuestions({
      gradeLabel: "Class 10", subject, topic, difficulty: "hard", questionCount: 3,
    });
  } catch (e) {
    console.error("[Test Generate] hard failed:", e);
    return NextResponse.json({ error: `Failed to generate hard questions: ${String(e)}` }, { status: 500 });
  }

  // Tag each question with its difficulty for analysis
  const tagged = [
    ...easyQuestions.map(q => ({ ...q, difficulty: "easy" as const })),
    ...mediumQuestions.map(q => ({ ...q, difficulty: "medium" as const })),
    ...hardQuestions.map(q => ({ ...q, difficulty: "hard" as const })),
  ];

  // Shuffle so difficulty doesn't follow a predictable order
  for (let i = tagged.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [tagged[i], tagged[j]] = [tagged[j]!, tagged[i]!];
  }

  return NextResponse.json({
    ok: true,
    topic,
    subject,
    questions: tagged,
    totalQuestions: tagged.length,
    timeLimitSeconds: 900, // 15 minutes
  });
}
