import type { Country } from './country';

export type GameMode =
  | 'flag-to-country'
  | 'country-to-capital'
  | 'flag-combo'
  | 'speed-round'
  | 'two-player';

export type QuestionType = 'flag-to-country' | 'country-to-capital';

export interface Question {
  id: string;
  type: QuestionType;
  subject: Country;
  options: Country[];
  correctIndex: number;
}

export interface ComboQuestion {
  id: string;
  flag: Country;
  options: { country: Country; isCorrect: boolean }[];
}

export interface AnswerRecord {
  questionId: string;
  countryId: string;
  isCorrect: boolean;
  responseTimeMs: number;
  pointsAwarded: number;
}

export interface GameState {
  mode: GameMode;
  questions: Question[] | ComboQuestion[];
  currentIndex: number;
  score: number;
  correctCount: number;
  wrongCount: number;
  startTime: number;
  answers: AnswerRecord[];
  isFinished: boolean;
}

export interface GameResult {
  id: string;
  mode: GameMode;
  score: number;
  correctCount: number;
  totalQuestions: number;
  durationMs: number;
  date: number;
  stars: 1 | 2 | 3;
}

export interface TwoPlayerState {
  player1Name: string;
  player2Name: string;
  currentRound: number;
  currentPlayer: 1 | 2;
  roundScores: {
    player1: number[];
    player2: number[];
  };
  isFinished: boolean;
}
