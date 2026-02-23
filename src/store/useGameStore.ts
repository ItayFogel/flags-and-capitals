import { create } from 'zustand';
import type { GameState, AnswerRecord, TwoPlayerState } from '../types/game';

interface GameStore {
  gameState: GameState | null;
  twoPlayerState: TwoPlayerState | null;
  currentStreak: number;
  startGame: (state: GameState) => void;
  submitAnswer: (record: AnswerRecord) => void;
  nextQuestion: () => void;
  endGame: () => void;
  clearGame: () => void;
  startTwoPlayer: (state: TwoPlayerState) => void;
  updateTwoPlayerScore: (player: 1 | 2, correctCount: number) => void;
  nextTwoPlayerRound: () => void;
  endTwoPlayer: () => void;
}

export const useGameStore = create<GameStore>((set, get) => ({
  gameState: null,
  twoPlayerState: null,
  currentStreak: 0,

  startGame: (state) => set({ gameState: state, currentStreak: 0 }),

  submitAnswer: (record) =>
    set((s) => ({
      gameState: s.gameState
        ? {
            ...s.gameState,
            score: s.gameState.score + record.pointsAwarded,
            correctCount: s.gameState.correctCount + (record.isCorrect ? 1 : 0),
            wrongCount: s.gameState.wrongCount + (record.isCorrect ? 0 : 1),
            answers: [...s.gameState.answers, record],
          }
        : null,
      currentStreak: record.isCorrect ? s.currentStreak + 1 : 0,
    })),

  nextQuestion: () =>
    set((s) => ({
      gameState: s.gameState
        ? { ...s.gameState, currentIndex: s.gameState.currentIndex + 1 }
        : null,
    })),

  endGame: () =>
    set((s) => ({
      gameState: s.gameState ? { ...s.gameState, isFinished: true } : null,
    })),

  clearGame: () => set({ gameState: null, currentStreak: 0 }),

  startTwoPlayer: (state) => set({ twoPlayerState: state }),

  updateTwoPlayerScore: (player, correctCount) =>
    set((s) => {
      if (!s.twoPlayerState) return {};
      const tp = s.twoPlayerState;
      const roundIdx = tp.currentRound - 1;
      if (player === 1) {
        const p1 = [...tp.roundScores.player1];
        p1[roundIdx] = correctCount;
        return { twoPlayerState: { ...tp, roundScores: { ...tp.roundScores, player1: p1 } } };
      } else {
        const p2 = [...tp.roundScores.player2];
        p2[roundIdx] = correctCount;
        return { twoPlayerState: { ...tp, roundScores: { ...tp.roundScores, player2: p2 } } };
      }
    }),

  nextTwoPlayerRound: () =>
    set((s) => {
      if (!s.twoPlayerState) return {};
      const tp = s.twoPlayerState;
      if (tp.currentPlayer === 1) {
        return { twoPlayerState: { ...tp, currentPlayer: 2 } };
      } else {
        return {
          twoPlayerState: {
            ...tp,
            currentPlayer: 1,
            currentRound: tp.currentRound + 1,
          },
        };
      }
    }),

  endTwoPlayer: () =>
    set((s) => ({
      twoPlayerState: s.twoPlayerState
        ? { ...s.twoPlayerState, isFinished: true }
        : null,
    })),
}));
