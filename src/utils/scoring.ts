import { GAME_CONFIG } from '../constants/gameConfig';

export function calculatePoints(
  isCorrect: boolean,
  responseTimeMs: number,
  streakCount: number,
): number {
  if (!isCorrect) return 0;

  const timeBonus = Math.max(
    0,
    Math.round(
      GAME_CONFIG.TIME_BONUS_MAX *
        (1 - responseTimeMs / GAME_CONFIG.TIME_BONUS_WINDOW_MS),
    ),
  );

  const multiplier =
    streakCount >= GAME_CONFIG.STREAK_BONUS_THRESHOLD_2
      ? 2
      : streakCount >= GAME_CONFIG.STREAK_BONUS_THRESHOLD_1
        ? 1.5
        : 1;

  return Math.round((GAME_CONFIG.BASE_POINTS + timeBonus) * multiplier);
}

export function calculateStars(
  correctCount: number,
  totalQuestions: number,
): 1 | 2 | 3 {
  const pct = correctCount / totalQuestions;
  if (pct >= 0.9) return 3;
  if (pct >= 0.6) return 2;
  return 1;
}
