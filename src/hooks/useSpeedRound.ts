import { useState, useRef, useCallback, useEffect } from 'react';
import { generateMixedQuestions } from './useQuestionGenerator';
import { calculatePoints } from '../utils/scoring';
import { useProgressStore } from '../store/useProgressStore';
import { COUNTRIES_BY_ID } from '../data/countries';
import { GAME_CONFIG } from '../constants/gameConfig';
import type { AppSettings } from '../types/progress';
import type { Question } from '../types/game';

export interface SpeedRoundState {
  questions: Question[];
  currentIndex: number;
  timeLeft: number;
  correctCount: number;
  wrongCount: number;
  streak: number;
  totalScore: number;
  isFinished: boolean;
}

const INITIAL_STATE: SpeedRoundState = {
  questions: [],
  currentIndex: 0,
  timeLeft: GAME_CONFIG.SPEED_ROUND_SECONDS,
  correctCount: 0,
  wrongCount: 0,
  streak: 0,
  totalScore: 0,
  isFinished: false,
};

// Pre-generate enough questions to last the full speed round
const SPEED_ROUND_QUESTION_POOL = 80;

export function useSpeedRound(
  settings: Pick<AppSettings, 'selectedRegion' | 'difficulty'>,
  weakIds: string[] = [],
) {
  const progressStore = useProgressStore();
  const [state, setState] = useState<SpeedRoundState>(INITIAL_STATE);
  const stateRef = useRef<SpeedRoundState>(INITIAL_STATE);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Keep stateRef in sync so answer() always reads the latest state without stale closure
  stateRef.current = state;

  // Cleanup interval on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, []);

  const start = useCallback(() => {
    // Clear any existing timer
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    const questions = generateMixedQuestions(SPEED_ROUND_QUESTION_POOL, settings, weakIds);
    const initial: SpeedRoundState = {
      ...INITIAL_STATE,
      questions,
      timeLeft: GAME_CONFIG.SPEED_ROUND_SECONDS,
    };
    stateRef.current = initial;
    setState(initial);

    // Countdown timer - ticks every second
    timerRef.current = setInterval(() => {
      setState((s) => {
        if (s.isFinished) {
          clearInterval(timerRef.current!);
          timerRef.current = null;
          return s;
        }
        const newTimeLeft = s.timeLeft - 1;
        if (newTimeLeft <= 0) {
          clearInterval(timerRef.current!);
          timerRef.current = null;
          return { ...s, timeLeft: 0, isFinished: true };
        }
        return { ...s, timeLeft: newTimeLeft };
      });
    }, 1000);
  }, [settings, weakIds]);

  const answer = useCallback(
    (chosenIndex: number) => {
      const s = stateRef.current;
      if (s.isFinished) return;

      const question = s.questions[s.currentIndex];
      if (!question) return;

      const isCorrect = chosenIndex === question.correctIndex;
      const newStreak = isCorrect ? s.streak + 1 : 0;
      // In speed round use a fixed response time for point calculation
      // (no per-question timer UI, only a round timer)
      const points = calculatePoints(isCorrect, 1500, s.streak);

      // Side effect: record to progress store
      const country = COUNTRIES_BY_ID[question.subject.id];
      if (country) {
        progressStore.recordAnswer(question.subject.id, isCorrect, country.difficulty === 3);
      }

      const next: SpeedRoundState = {
        ...s,
        currentIndex: s.currentIndex + 1,
        correctCount: s.correctCount + (isCorrect ? 1 : 0),
        wrongCount: s.wrongCount + (isCorrect ? 0 : 1),
        streak: newStreak,
        totalScore: s.totalScore + points,
      };
      stateRef.current = next;
      setState(next);
    },
    [progressStore],
  );

  return { state, start, answer };
}
