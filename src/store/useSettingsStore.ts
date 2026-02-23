import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AppSettings } from '../types/progress';

interface SettingsStore extends AppSettings {
  setRegion: (region: AppSettings['selectedRegion']) => void;
  setDifficulty: (d: AppSettings['difficulty']) => void;
  setQuestionsPerGame: (n: AppSettings['questionsPerGame']) => void;
  toggleSound: () => void;
  toggleHaptic: () => void;
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      soundEnabled: true,
      hapticEnabled: true,
      selectedRegion: 'all',
      difficulty: 'all',
      questionsPerGame: 10,
      setRegion: (selectedRegion) => set({ selectedRegion }),
      setDifficulty: (difficulty) => set({ difficulty }),
      setQuestionsPerGame: (questionsPerGame) => set({ questionsPerGame }),
      toggleSound: () => set((s) => ({ soundEnabled: !s.soundEnabled })),
      toggleHaptic: () => set((s) => ({ hapticEnabled: !s.hapticEnabled })),
    }),
    {
      name: 'flags-app-settings-v1',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
