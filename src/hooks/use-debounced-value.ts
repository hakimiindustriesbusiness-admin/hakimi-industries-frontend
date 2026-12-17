"use client";

import { useEffect, useRef, useState } from "react";

export function useDebouncedValue<T>(value: T, delayMs = 350, onDebounced?: (next: T) => void): T {
  const [debounced, setDebounced] = useState(value);
  const onDebouncedRef = useRef(onDebounced);
  const isFirstDebounceRef = useRef(true);

  useEffect(() => {
    onDebouncedRef.current = onDebounced;
  }, [onDebounced]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebounced((prev) => {
        const next = value;
        const changed = prev !== next;
        if (changed && !isFirstDebounceRef.current) {
          onDebouncedRef.current?.(next);
        }
        if (isFirstDebounceRef.current) {
          isFirstDebounceRef.current = false;
        }
        return next;
      });
    }, delayMs);
    return () => window.clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}