import { useCallback, useEffect, useState } from "react";

export const SPEEDS = { Slow: 0.6, Normal: 1, Fast: 2.5 };

let speedPreference = "Normal"; // kept when new input restarts the lesson

// `blocked` means a question is waiting for an answer, so time stands still.
export function usePlayer({ last, start = 0, autoplay = false, blocked = false, readingTime = 1200 }) {
  const [index, setIndex] = useState(Math.min(start, last));
  const [playing, setPlaying] = useState(autoplay);
  const [speed, setSpeedState] = useState(speedPreference);
  const atEnd = index >= last;

  const setSpeed = useCallback((name) => {
    speedPreference = name;
    setSpeedState(name);
  }, []);
  const seek = useCallback((i) => {
    setPlaying(false);
    setIndex(Math.max(0, Math.min(last, i)));
  }, [last]);
  const next = useCallback(() => !blocked && seek(index + 1), [blocked, index, seek]);
  const prev = useCallback(() => seek(index - 1), [index, seek]);
  const toggle = useCallback(() => {
    if (atEnd) setIndex(0);
    setPlaying((p) => atEnd || !p);
  }, [atEnd]);

  useEffect(() => {
    if (!playing || blocked) return undefined;
    if (atEnd) {
      setPlaying(false);
      return undefined;
    }
    const timer = setTimeout(() => setIndex((i) => i + 1), readingTime / SPEEDS[speed]);
    return () => clearTimeout(timer);
  }, [playing, blocked, atEnd, index, speed, readingTime]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.("input, textarea, select")) return;
      if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
      else if (e.key === " " && !e.target.closest?.("button, a, summary")) toggle();
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev, toggle]);

  return { index, last, atEnd, playing, speed, blocked, setSpeed, seek, next, prev, toggle };
}
