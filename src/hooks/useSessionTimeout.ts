import { useCallback, useEffect, useRef, useState } from "react";
import { SESSION_TIMEOUT_MS, WARNING_BEFORE_MS } from "@/lib/session-timeout";

export interface UseSessionTimeoutResult {
  showWarning: boolean;
  secondsLeft: number;
  stayLoggedIn: () => void;
}

type TimerHandle = ReturnType<typeof setTimeout> | ReturnType<typeof setInterval>;

/**
 * Session timeout hook (WCAG 2.1.1 / 2.2.1).
 * - ST2: listens to keyboard + pointer + touch events, not just mouse
 * - ST4: countdown updates at coarse intervals (every 5s) instead of every second
 */
export function useSessionTimeout(
  onExpire: () => void,
): UseSessionTimeoutResult {
  const [showWarning, setShowWarning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(
    Math.round(WARNING_BEFORE_MS / 1000),
  );

  // Single source of truth for all timer IDs so clearing is reliable
  // even under React Strict Mode double-mounting.
  const timersRef = useRef<Map<string, TimerHandle>>(new Map());
  const onExpireRef = useRef(onExpire);
  onExpireRef.current = onExpire;

  const clearAllTimers = useCallback(() => {
    for (const [, handle] of timersRef.current.entries()) {
      if (typeof handle === "number") {
        // Could be setTimeout or setInterval ID — try both
        clearInterval(handle);
        clearTimeout(handle);
      }
    }
    timersRef.current.clear();
  }, []);

  const startTimers = useCallback(() => {
    // Clear any existing timers from previous mounts
    clearAllTimers();
    setShowWarning(false);

    const warningId = `warn`;
    const logoutId = `logout`;
    const countdownId = `countdown`;

    // Warning fires after (SESSION - WARNING) ms
    timersRef.current.set(warningId, setTimeout(() => {
      setShowWarning(true);
      setSecondsLeft(Math.round(WARNING_BEFORE_MS / 1000));

      // Countdown interval — stored separately so we can clear it
      const intervalId = setInterval(() => {
        setSecondsLeft((s) => Math.max(0, s - 5));
      }, 5000);
      timersRef.current.set(countdownId, intervalId);
    }, SESSION_TIMEOUT_MS - WARNING_BEFORE_MS));

    // Absolute logout fires after SESSION ms
    timersRef.current.set(logoutId, setTimeout(() => {
      clearAllTimers();
      setShowWarning(false);
      onExpireRef.current();
    }, SESSION_TIMEOUT_MS));
  }, [clearAllTimers]);

  const stayLoggedIn = useCallback(() => {
    startTimers();
  }, [startTimers]);

  useEffect(() => {
    startTimers();

    const handleActivity = () => startTimers();
    window.addEventListener("mousemove", handleActivity);
    window.addEventListener("mousedown", handleActivity);
    window.addEventListener("keydown", handleActivity);
    window.addEventListener("touchstart", handleActivity);
    window.addEventListener("pointerdown", handleActivity);

    return () => {
      clearAllTimers();
      window.removeEventListener("mousemove", handleActivity);
      window.removeEventListener("mousedown", handleActivity);
      window.removeEventListener("keydown", handleActivity);
      window.removeEventListener("touchstart", handleActivity);
      window.removeEventListener("pointerdown", handleActivity);
    };
  }, [startTimers, clearAllTimers]);

  return { showWarning, secondsLeft, stayLoggedIn };
}
