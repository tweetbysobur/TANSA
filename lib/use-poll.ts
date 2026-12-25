"use client";
import { useCallback, useEffect, useState } from "react";
import { api } from "./api.ts";

/** Loads a path, then again every few seconds while the page is visible. */
export function usePoll<T>(path: string, seconds: number) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    try {
      setData(await api<T>(path));
      setError("");
    } catch (problem) {
      setError((problem as Error).message);
    }
  }, [path]);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let stopped = false;
    const tick = async () => {
      if (!document.hidden) await load();
      if (!stopped) timer = setTimeout(tick, seconds * 1000);
    };
    tick();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [load, seconds]);
  return { data, setData, error, load };
}
