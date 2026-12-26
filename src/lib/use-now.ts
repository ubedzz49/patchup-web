"use client";
import { useEffect, useState } from "react";

// a clock that re-renders every `everyMs`, so "opens in 15 min" style checks stay pure during render
export function useNow(everyMs = 30_000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), everyMs);
    return () => clearInterval(t);
  }, [everyMs]);
  return now;
}
