"use client";
import { useEffect, useRef, useState } from "react";

/**
 * useState that is saved to localStorage under `key`.
 * The first render uses `initial` (so server and client HTML match), then the saved
 * value loads in an effect; `loaded` turns true once that has happened.
 * Writes are debounced by 300 ms.
 */
export function useLocal<T>(key: string, initial: T): [T, (v: T | ((prev: T) => T)) => void, boolean] {
  const [value, setValue] = useState<T>(initial);
  const [loaded, setLoaded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- loading saved state once after mount
      if (raw) setValue(JSON.parse(raw) as T);
    } catch {
      /* private mode or bad JSON: keep the initial value */
    }
    setLoaded(true);
  }, [key]);

  useEffect(() => {
    if (!loaded) return;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch {
        /* storage full or blocked */
      }
    }, 300);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [key, value, loaded]);

  return [value, setValue, loaded];
}

/** Read another tool's saved value once (e.g. the cover letter reading the résumé). */
export function readLocal<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}
