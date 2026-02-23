import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Achievement, AchievementId } from '../types/achievements';
import { ALL_ACHIEVEMENTS } from '../types/achievements';
import type { AppProgress } from '../types/progress';

interface AchievementsStore {
  achievements: Record<AchievementId, Achievement>;
  newlyUnlocked: AchievementId[];
  checkAndUnlock: (progress: AppProgress & { currentStreak: number }) => AchievementId[];
  clearNewlyUnlocked: () => void;
}

const initialAchievements = Object.fromEntries(
  ALL_ACHIEVEMENTS.map((a) => [a.id, { ...a, unlockedAt: null }]),
) as Record<AchievementId, Achievement>;

export const useAchievementsStore = create<AchievementsStore>()(
  persist(
    (set, get) => ({
      achievements: initialAchievements,
      newlyUnlocked: [],

      checkAndUnlock: (progress) => {
        const { achievements } = get();
        const newlyUnlocked: AchievementId[] = [];

        const check = (id: AchievementId, condition: boolean) => {
          if (condition && !achievements[id]?.unlockedAt) {
            newlyUnlocked.push(id);
          }
        };

        check('first_game',        progress.totalGamesPlayed >= 1);
        check('games_10',          progress.totalGamesPlayed >= 10);
        check('games_50',          progress.totalGamesPlayed >= 50);
        check('correct_50',        progress.totalCorrectAnswers >= 50);
        check('correct_200',       progress.totalCorrectAnswers >= 200);
        check('correct_1000',      progress.totalCorrectAnswers >= 1000);
        check('streak_5',          progress.bestStreakEver >= 5);
        check('streak_10',         progress.bestStreakEver >= 10);
        check('streak_20',         progress.bestStreakEver >= 20);
        check('obscure_10',        progress.obscureCorrect.length >= 10);
        check('obscure_30',        progress.obscureCorrect.length >= 30);
        check('speed_20',          progress.speedRoundBest >= 20);
        check('two_player_winner', progress.twoPlayerWins >= 1);
        check('two_player_10',     progress.twoPlayerWins >= 10);

        // Region mastery - computed outside (passed via progress extension)
        const cp = progress.countryProgress;
        const byRegion = (regionId: string) => {
          const { COUNTRIES } = require('../data/countries');
          const regional = COUNTRIES.filter((c: { region: string }) => c.region === regionId);
          if (!regional.length) return 0;
          const mastered = regional.filter(
            (c: { id: string }) => (cp[c.id]?.masteryLevel ?? 0) >= 2,
          ).length;
          return (mastered / regional.length) * 100;
        };

        check('master_europe',   byRegion('europe') >= 80);
        check('master_asia',     byRegion('asia') >= 80);
        check('master_africa',   byRegion('africa') >= 80);
        check('master_americas', byRegion('north-america') >= 80 && byRegion('south-america') >= 80);
        check('master_all',      ['europe','asia','africa','north-america','south-america','oceania','middle-east'].every(r => byRegion(r) >= 80));

        if (newlyUnlocked.length > 0) {
          const now = Date.now();
          set((s) => ({
            achievements: {
              ...s.achievements,
              ...Object.fromEntries(
                newlyUnlocked.map((id) => [id, { ...s.achievements[id], unlockedAt: now }]),
              ),
            },
            newlyUnlocked: [...s.newlyUnlocked, ...newlyUnlocked],
          }));
        }

        return newlyUnlocked;
      },

      clearNewlyUnlocked: () => set({ newlyUnlocked: [] }),
    }),
    {
      name: 'flags-app-achievements-v1',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
