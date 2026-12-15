"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * SSR-safe localStorage hook.
 * Always seeds `defaultValue` on first visit, then hydrates on the client
 * so the server render and the first client render stay in sync.
 */
export function useLocalStorage<T>(key: string, defaultValue: T) {
  const [value, setValue] = useState<T>(defaultValue);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw === null) {
        window.localStorage.setItem(key, JSON.stringify(defaultValue));
        setValue(defaultValue);
      } else {
        setValue(JSON.parse(raw) as T);
      }
    } catch {
      setValue(defaultValue);
    } finally {
      setIsReady(true);
    }
    // defaultValue is a stable module constant in this app
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const setStoredValue = useCallback(
    (updater: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const next =
          typeof updater === "function"
            ? (updater as (p: T) => T)(prev)
            : updater;
        try {
          window.localStorage.setItem(key, JSON.stringify(next));
        } catch {
          /* quota / private mode */
        }
        return next;
      });
    },
    [key],
  );

  return { value, setValue: setStoredValue, isReady };
}
