"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Two-step confirmation: first call arms, second call within `ms` runs the action. */
export function useArmedAction(action: () => void, ms = 4000) {
  const [armed, setArmed] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const trigger = useCallback(
    (needsConfirm = true) => {
      if (timer.current) clearTimeout(timer.current);
      if (!needsConfirm || armed) {
        setArmed(false);
        action();
        return;
      }
      setArmed(true);
      timer.current = setTimeout(() => setArmed(false), ms);
    },
    [action, armed, ms],
  );

  return [armed, trigger] as const;
}
