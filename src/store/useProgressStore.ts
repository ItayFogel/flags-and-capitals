import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AppProgress, CountryProgress, ModeStats } from '../types/progress';
import type { GameMode, GameResult } from '../types/game';
import { COUNTRIES } from '../data/countries';
import { GAME_CONFIG } from '../constants/gameConfig';

const makeModeStats = (mode: GameMode): ModeStats => ({
  mode,
  gamesPlayed: 0,
  bestScore: 0,
  bestStreak: 0,
  totalCorrect: 0,
  totalAsked: 0,
});

const INITIAL_PROGRESS: AppProgress = {
  version: 1,
  countryProgress: Object.fromEntries(
    COUNTRIES.map((c) => [
      c.id,
      {
        countryId: c.id,
        timesAsked: 0,
        timesCorrect: 0,
        lastSeenDate: null,
        nextReviewDate: null,
        masteryLevel: 0,
      } as CountryProgress,
    ]),
  ),
  modeStats: {
    'flag-to-country':    makeModeStats('flag-to-country'),
    'country-to-capital': makeModeStats('country-to-capital'),
    'flag-combo':         makeModeStats('flag-combo'),
    'speed-round':        makeModeStats('speed-round'),
    'two-player':         makeModeStats('two-player'),
  },
  recentResults: [],
  totalStars: 0,
  lastPlayedDate: null,
  currentStreak: 0,
  totalGamesPlayed: 0,
  totalCorrectAnswers: 0,
  bestStreakEver: 0,
  twoPlayerWins: 0,
  obscureCorrect: [],
  speedRoundBest: 0,
};

interface ProgressStore extends AppProgress {
  recordAnswer: (countryId: string, isCorrect: boolean, isObscure: boolean) => void;
  addResult: (result: GameResult, streakBroken: boolean) => void;
  updateModeStats: (mode: GameMode, score: number, streak: number, correct: number, asked: number) => void;
  addTwoPlayerWin: () => void;
  updateSpeedBest: (count: number) => void;
  getWeakCountries: (limit?: number) => string[];
  getMasteryByRegion: (regionId: string) => number;
  resetAll: () => void;
}

export const useProgressStore = create<ProgressStore>()(
  persist(
    (set, get) => ({
      ...INITIAL_PROGRESS,

      recordAnswer: (countryId, isCorrect, isObscure) => {
        set((state) => {
          const prev = state.countryProgress[countryId] ?? {
            countryId,
            timesAsked: 0,
            timesCorrect: 0,
            lastSeenDate: null,
            nextReviewDate: null,
            masteryLevel: 0,
          };
          const timesCorrect = prev.timesCorrect + (isCorrect ? 1 : 0);
          const timesAsked = prev.timesAsked + 1;
          const accuracy = timesCorrect / timesAsked;

          const masteryLevel: 0 | 1 | 2 | 3 =
            timesAsked >= 10 && accuracy >= 0.8
              ? 3
              : timesAsked >= 5 && accuracy >= 0.6
                ? 2
                : timesCorrect >= 1
                  ? 1
                  : 0;

          const delay = GAME_CONFIG.MASTERY_REVIEW_DELAYS_MS[masteryLevel];
          const nextReviewDate = isCorrect
            ? delay === 0 ? null : Date.now() + delay
            : Date.now() + GAME_CONFIG.WRONG_REVIEW_DELAY_MS;

          const newObscure =
            isCorrect && isObscure && !state.obscureCorrect.includes(countryId)
              ? [...state.obscureCorrect, countryId]
              : state.obscureCorrect;

          return {
            countryProgress: {
              ...state.countryProgress,
              [countryId]: {
                ...prev,
                timesCorrect,
                timesAsked,
                masteryLevel,
                nextReviewDate,
                lastSeenDate: Date.now(),
              },
            },
            totalCorrectAnswers: state.totalCorrectAnswers + (isCorrect ? 1 : 0),
            obscureCorrect: newObscure,
          };
        });
      },

      addResult: (result, streakBroken) => {
        set((state) => {
          const newStreak = streakBroken ? 0 : state.currentStreak + 1;
          return {
            recentResults: [result, ...state.recentResults].slice(0, GAME_CONFIG.MAX_RECENT_RESULTS),
            totalStars: state.totalStars + result.stars,
            lastPlayedDate: Date.now(),
            currentStreak: newStreak,
            totalGamesPlayed: state.totalGamesPlayed + 1,
          };
        });
      },

      updateModeStats: (mode, score, streak, correct, asked) => {
        set((state) => {
          const prev = state.modeStats[mode];
          return {
            modeStats: {
              ...state.modeStats,
              [mode]: {
                ...prev,
                gamesPlayed: prev.gamesPlayed + 1,
                bestScore: Math.max(prev.bestScore, score),
                bestStreak: Math.max(prev.bestStreak, streak),
                totalCorrect: prev.totalCorrect + correct,
                totalAsked: prev.totalAsked + asked,
              },
            },
            bestStreakEver: Math.max(state.bestStreakEver, streak),
          };
        });
      },

      addTwoPlayerWin: () => set((s) => ({ twoPlayerWins: s.twoPlayerWins + 1 })),

      updateSpeedBest: (count) =>
        set((s) => ({ speedRoundBest: Math.max(s.speedRoundBest, count) })),

      getWeakCountries: (limit = 30) => {
        const now = Date.now();
        const { countryProgress } = get();
        return Object.values(countryProgress)
          .filter(
            (p) =>
              p.masteryLevel < 3 &&
              (p.nextReviewDate === null || p.nextReviewDate <= now),
          )
          .sort((a, b) => (a.nextReviewDate ?? 0) - (b.nextReviewDate ?? 0))
          .slice(0, limit)
          .map((p) => p.countryId);
      },

      getMasteryByRegion: (regionId) => {
        const { countryProgress } = get();
        const regional = COUNTRIES.filter((c) => c.region === regionId);
        if (!regional.length) return 0;
        const mastered = regional.filter(
          (c) => (countryProgress[c.id]?.masteryLevel ?? 0) >= 2,
        ).length;
        return Math.round((mastered / regional.length) * 100);
      },

      resetAll: () => set(INITIAL_PROGRESS),
    }),
    {
      name: 'flags-app-progress-v1',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
