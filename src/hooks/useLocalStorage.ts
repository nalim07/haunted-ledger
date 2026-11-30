"use client";

import { useCallback, useSyncExternalStore } from "react";

type Listener = () => void;
const listeners = new Map<string, Set<Listener>>();

function emit(key: string) {
  listeners.get(key)?.forEach((l) => l());
}

interface Cache<T> {
  raw: string | null;
  value: T;
}
const caches = new Map<string, Cache<unknown>>();

/**
 * LocalStorage-backed state via useSyncExternalStore.
 * Returns `null` on the server and during hydration, so server and client
 * markup always match; the real value arrives right after.
 */
export function useLocalStorage<T>(
  key: string,
  fallback: T,
  parse: (raw: unknown) => T,
) {
  const subscribe = useCallback(
    (cb: Listener) => {
      let set = listeners.get(key);
      if (!set) listeners.set(key, (set = new Set()));
      set.add(cb);
      const onStorage = (e: StorageEvent) => {
        if (e.key === key || e.key === null) cb();
      };
      window.addEventListener("storage", onStorage);
      return () => {
        set.delete(cb);
        window.removeEventListener("storage", onStorage);
      };
    },
    [key],
  );

  const read = useCallback((): T => {
    let raw: string | null = null;
    try {
      raw = window.localStorage.getItem(key);
    } catch {
      /* storage blocked: fall through to cache/fallback */
    }
    const cached = caches.get(key) as Cache<T> | undefined;
    if (cached && cached.raw === raw) return cached.value;
    let value = fallback;
    if (raw !== null) {
      try {
        value = parse(JSON.parse(raw));
      } catch {
        value = fallback;
      }
    }
    caches.set(key, { raw, value });
    return value;
  }, [key, fallback, parse]);

  const value = useSyncExternalStore<T | null>(subscribe, read, () => null);

  const update = useCallback(
    (next: T | ((prev: T) => T)) => {
      const prev = read();
      const resolved =
        typeof next === "function" ? (next as (p: T) => T)(prev) : next;
      const raw = JSON.stringify(resolved);
      try {
        window.localStorage.setItem(key, raw);
      } catch {
        /* quota or private mode: keep in-memory value only */
      }
      caches.set(key, { raw, value: resolved });
      emit(key);
    },
    [key, read],
  );

  return [value, update] as const;
}
