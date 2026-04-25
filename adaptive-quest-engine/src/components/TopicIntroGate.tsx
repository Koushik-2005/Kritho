"use client";

import { useState } from "react";
import type { TopicIntroData } from "@/lib/curriculum";
import { TopicIntro } from "@/components/TopicIntro";
import { QuestRunner } from "@/components/QuestRunner";

interface TopicIntroGateProps {
  questId: number;
  topic: string;
  levelNum: number;
  difficulty: "easy" | "medium" | "hard";
  intro: TopicIntroData;
}

export function TopicIntroGate({ questId, topic, levelNum, difficulty, intro }: TopicIntroGateProps) {
  const [started, setStarted] = useState(false);

  if (!started) {
    return (
      <TopicIntro
        topic={topic}
        levelNum={levelNum}
        difficulty={difficulty}
        intro={intro}
        onStart={() => setStarted(true)}
      />
    );
  }

  return <QuestRunner questId={questId} />;
}
