"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import type { TimerPhase, Block } from "@/lib/types";

interface TimerState {
  phase: TimerPhase;
  secondsLeft: number;
  totalSeconds: number;
  blocks: Block[];
  currentBlockStart: number | null;
}

export function useTimer(onPhaseEnd: () => void, focusDuration: number, breakDuration: number) {
  const [state, setState] = useState<TimerState>({
    phase: "idle",
    secondsLeft: focusDuration,
    totalSeconds: focusDuration,
    blocks: [],
    currentBlockStart: null,
  });

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const tick = useCallback(() => {
    setState((prev) => {
      if (prev.secondsLeft <= 1) {
        // Time's up — transition phase
        if (prev.phase === "focus") {
          const now = Date.now();
          const newBlock: Block = {
            startedAt: prev.currentBlockStart!,
            endedAt: now,
            durationSeconds: focusDuration,
          };
          setTimeout(onPhaseEnd, 0);
          return {
            ...prev,
            phase: "break",
            secondsLeft: breakDuration,
            totalSeconds: breakDuration,
            blocks: [...prev.blocks, newBlock],
            currentBlockStart: null,
          };
        }
        if (prev.phase === "break") {
          setTimeout(onPhaseEnd, 0);
          return {
            ...prev,
            phase: "review",
            secondsLeft: 0,
            totalSeconds: 0,
          };
        }
        return prev;
      }
      return { ...prev, secondsLeft: prev.secondsLeft - 1 };
    });
  }, [onPhaseEnd, focusDuration, breakDuration]);

  // Manage the interval
  useEffect(() => {
    if (state.phase === "focus" || state.phase === "break") {
      clearTimer();
      intervalRef.current = setInterval(tick, 1000);
    } else {
      clearTimer();
    }
    return clearTimer;
  }, [state.phase, tick, clearTimer]);

  const startSession = useCallback(() => {
    setState({
      phase: "focus",
      secondsLeft: focusDuration,
      totalSeconds: focusDuration,
      blocks: [],
      currentBlockStart: Date.now(),
    });
  }, [focusDuration]);

  const addBlock = useCallback(() => {
    setState((prev) => ({
      ...prev,
      phase: "focus",
      secondsLeft: focusDuration,
      totalSeconds: focusDuration,
      currentBlockStart: Date.now(),
    }));
  }, [focusDuration]);

  const endSession = useCallback(() => {
    clearTimer();
    setState((prev) => ({
      ...prev,
      phase: "review",
      secondsLeft: 0,
      totalSeconds: 0,
      currentBlockStart: null,
    }));
  }, [clearTimer]);

  const cancelBlock = useCallback(() => {
    clearTimer();
    setState((prev) => {
      if (prev.blocks.length === 0) {
        return {
          phase: "idle",
          secondsLeft: focusDuration,
          totalSeconds: focusDuration,
          blocks: [],
          currentBlockStart: null,
        };
      }
      return {
        ...prev,
        phase: "review",
        secondsLeft: 0,
        totalSeconds: 0,
        currentBlockStart: null,
      };
    });
  }, [clearTimer, focusDuration]);

  const confirmReview = useCallback(() => {
    clearTimer();
    setState({
      phase: "idle",
      secondsLeft: focusDuration,
      totalSeconds: focusDuration,
      blocks: [],
      currentBlockStart: null,
    });
  }, [clearTimer, focusDuration]);

  const reset = useCallback(() => {
    clearTimer();
    setState({
      phase: "idle",
      secondsLeft: focusDuration,
      totalSeconds: focusDuration,
      blocks: [],
      currentBlockStart: null,
    });
  }, [clearTimer, focusDuration]);

  return {
    phase: state.phase,
    secondsLeft: state.secondsLeft,
    totalSeconds: state.totalSeconds,
    blocks: state.blocks,
    progress: state.totalSeconds > 0 ? 1 - state.secondsLeft / state.totalSeconds : 0,
    startSession,
    addBlock,
    endSession,
    cancelBlock,
    confirmReview,
    reset,
  };
}
