import { useRef } from 'react';
import { useGameStore } from '../store/useGameStore';
import { useProgressStore } from '../store/useProgressStore';
import { useAchievementsStore } from '../store/useAchievementsStore';
import { calculatePoints, calculateStars } from '../utils/scoring';
import { COUNTRIES_BY_ID } from '../data/countries';
import type { GameMode, Question, ComboQuestion, GameResult, AnswerRecord } from '../types/game';

export function useGameLogic(mode: GameMode) {
  const gameStore = useGameStore();
  const progressStore = useProgressStore();
  const achievementsStore = useAchievementsStore();
  const questionStartTime = useRef<number>(Date.now());

  const startRound = (questions: Question[] | ComboQuestion[]) => {
    gameStore.startGame({
      mode,
      questions,
      currentIndex: 0,
      score: 0,
      correctCount: 0,
      wrongCount: 0,
      startTime: Date.now(),
      answers: [],
      isFinished: false,
    });
    questionStartTime.current = Date.now();
  };

  /**
   * Records the chosen answer and updates game + progress stores.
   * @param chosenIndex - the index of the option the player tapped
   * @returns { points } earned for this answer
   */
  const submitAnswer = (chosenIndex: number): { points: number } => {
    const gs = useGameStore.getState().gameState;
    if (!gs) return { points: 0 };

    const question = gs.questions[gs.currentIndex];
    const responseTimeMs = Date.now() - questionStartTime.current;

    let isCorrect = false;
    let countryId = '';
    let questionId = '';

    if (mode === 'flag-combo') {
      const q = question as ComboQuestion;
      isCorrect = q.options[chosenIndex]?.isCorrect ?? false;
      countryId = q.flag.id;
      questionId = q.id;
    } else {
      const q = question as Question;
      isCorrect = chosenIndex === q.correctIndex;
      countryId = q.subject.id;
      questionId = q.id;
    }

    // Read streak BEFORE submitting (multiplier is based on existing streak)
    const streak = useGameStore.getState().currentStreak;
    const points = calculatePoints(isCorrect, responseTimeMs, streak);

    const record: AnswerRecord = {
      questionId,
      countryId,
      isCorrect,
      responseTimeMs,
      pointsAwarded: points,
    };

    gameStore.submitAnswer(record);

    // Persist to progress store
    const country = COUNTRIES_BY_ID[countryId];
    if (country) {
      progressStore.recordAnswer(countryId, isCorrect, country.difficulty === 3);
    }

    // Reset question start time for next question
    questionStartTime.current = Date.now();

    return { points };
  };

  /**
   * Finalises the game: computes stars, persists result, triggers achievement check.
   * @returns the completed GameResult
   */
  const finishGame = (): GameResult => {
    const gs = useGameStore.getState().gameState;
    if (!gs) {
      // Fallback – should not happen in normal flow
      return {
        id: 'result-fallback-' + Date.now(),
        mode,
        score: 0,
        correctCount: 0,
        totalQuestions: 0,
        durationMs: 0,
        date: Date.now(),
        stars: 1,
      };
    }

    const now = Date.now();
    const durationMs = now - gs.startTime;
    const stars = calculateStars(gs.correctCount, gs.questions.length);

    const result: GameResult = {
      id: 'result-' + now,
      mode,
      score: gs.score,
      correctCount: gs.correctCount,
      totalQuestions: gs.questions.length,
      durationMs,
      date: now,
      stars,
    };

    const peakStreak = useGameStore.getState().currentStreak;

    progressStore.addResult(result, false);
    progressStore.updateModeStats(
      mode,
      gs.score,
      peakStreak,
      gs.correctCount,
      gs.questions.length,
    );
    achievementsStore.checkAndUnlock(progressStore as any);
    gameStore.endGame();

    return result;
  };

  return { startRound, submitAnswer, finishGame };
}
