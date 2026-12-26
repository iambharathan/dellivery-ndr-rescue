"use client";

import { useEffect, useRef, useState } from "react";

const IDLE_MS = 10 * 60_000;
const SIGNS_OF_LIFE = ["pointermove", "pointerdown", "keydown", "scroll", "focus"] as const;

/**
 * Calls `work` every few seconds, but only while somebody is looking: not in a hidden tab, and not ten minutes
 * after the last sign of life. A console that somebody left open for the night must not use up our server time.
 *
 * Returns false while it sleeps.
 */
export function usePolling(work: () => Promise<void>, seconds: number): boolean {
  const [isAwake, setAwake] = useState(true);
  const latest = useRef(work);
  useEffect(() => {
    latest.current = work;
  });

  useEffect(() => {
    let lastSeen = Date.now();
    let timer: ReturnType<typeof setTimeout> | undefined;
    let isBusy = false;
    let isOver = false;
    const wait = () => {
      timer = setTimeout(run, seconds * 1000);
    };
    const run = async () => {
      timer = undefined;
      if (document.hidden || Date.now() - lastSeen > IDLE_MS) return setAwake(false);
      isBusy = true;
      try {
        await latest.current();
      } catch {
        // No connection right now. Try again next time.
      }
      isBusy = false;
      if (!isOver) wait();
    };
    const wake = () => {
      lastSeen = Date.now();
      if (document.hidden || timer !== undefined || isBusy) return;
      setAwake(true);
      void run();
    };
    wait();
    for (const sign of SIGNS_OF_LIFE) window.addEventListener(sign, wake, { passive: true });
    document.addEventListener("visibilitychange", wake);
    return () => {
      isOver = true;
      clearTimeout(timer);
      for (const sign of SIGNS_OF_LIFE) window.removeEventListener(sign, wake);
      document.removeEventListener("visibilitychange", wake);
    };
  }, [seconds]);
  return isAwake;
}
