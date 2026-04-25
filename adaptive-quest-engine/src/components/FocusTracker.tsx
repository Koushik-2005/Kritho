"use client";

import { useEffect, useRef } from "react";

type FocusTrackerProps = {
  sessionId?: number;
};

export function FocusTracker({ sessionId }: FocusTrackerProps) {
  const startedAtRef = useRef(0);
  const hiddenAtRef = useRef<number | null>(null);
  const inactiveMsRef = useRef(0);
  const lastActivityRef = useRef(0);

  useEffect(() => {
    const now = Date.now();
    startedAtRef.current = now;
    lastActivityRef.current = now;

    function onVisibilityChange() {
      if (document.hidden) {
        hiddenAtRef.current = Date.now();
      } else if (hiddenAtRef.current) {
        inactiveMsRef.current += Date.now() - hiddenAtRef.current;
        hiddenAtRef.current = null;
        lastActivityRef.current = Date.now();
      }
    }

    function onActivity() {
      lastActivityRef.current = Date.now();
    }

    function sendActivity() {
      const totalMinutes = Math.max(
        1,
        Math.round((Date.now() - startedAtRef.current) / 60000),
      );

      const inactiveMinutes = Math.round(inactiveMsRef.current / 60000);

      const payload = JSON.stringify({
        sessionId,
        timeSpentMinutes: totalMinutes,
        inactiveMinutes,
      });

      if (navigator.sendBeacon) {
        const blob = new Blob([payload], { type: "application/json" });
        navigator.sendBeacon("/api/activity/track", blob);
      } else {
        void fetch("/api/activity/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
          keepalive: true,
        });
      }
    }

    const idleInterval = window.setInterval(() => {
      if (Date.now() - lastActivityRef.current > 60000) {
        inactiveMsRef.current += 15000;
        lastActivityRef.current = Date.now();
      }
    }, 15000);

    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("mousemove", onActivity);
    window.addEventListener("keydown", onActivity);
    window.addEventListener("beforeunload", sendActivity);

    return () => {
      clearInterval(idleInterval);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("mousemove", onActivity);
      window.removeEventListener("keydown", onActivity);
      window.removeEventListener("beforeunload", sendActivity);
      sendActivity();
    };
  }, [sessionId]);

  return null;
}