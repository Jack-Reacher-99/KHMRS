import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { STORAGE_KEYS } from '../constants';
import { colors } from '../theme/colors';

export const useThemeStore = create(
  persist(
    (set, get) => ({
      mode: 'light',
      colors: colors.light,
      toggleTheme: () => set((state) => {
        const newMode = state.mode === 'light' ? 'dark' : 'light';
        return {
          mode: newMode,
          colors: colors[newMode]
        };
      }),
      setTheme: (mode) => set({
        mode,
        colors: colors[mode]
      }),
      getColors: () => get().colors,
    }),
    {
      name: STORAGE_KEYS.THEME_MODE,
    }
  )
);
