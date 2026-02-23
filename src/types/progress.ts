import type { GameMode } from './game';
import type { RegionId } from './country';

export interface CountryProgress {
  countryId: string;
  timesAsked: number;
  timesCorrect: number;
  lastSeenDate: number | null;
  nextReviewDate: number | null;
  masteryLevel: 0 | 1 | 2 | 3;
}

export interface ModeStats {
  mode: GameMode;
  gamesPlayed: number;
  bestScore: number;
  bestStreak: number;
  totalCorrect: number;
  totalAsked: number;
}

export interface AppProgress {
  version: number;
  countryProgress: Record<string, CountryProgress>;
  modeStats: Record<GameMode, ModeStats>;
  recentResults: import('./game').GameResult[];
  totalStars: number;
  lastPlayedDate: number | null;
  currentStreak: number;
  totalGamesPlayed: number;
  totalCorrectAnswers: number;
  bestStreakEver: number;
  twoPlayerWins: number;
  obscureCorrect: string[];
  speedRoundBest: number;
}

export interface AppSettings {
  soundEnabled: boolean;
  hapticEnabled: boolean;
  selectedRegion: 'all' | RegionId;
  difficulty: 'all' | 'easy' | 'hard';
  questionsPerGame: 10 | 15 | 20;
}

export type DifficultyFilter = AppSettings['difficulty'];
