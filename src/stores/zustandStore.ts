import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface PersistentState {
  darkMode: boolean;
  toggleDarkMode: () => void;
  setSystemPreference: () => void;
}

// Check if user prefers dark mode
const prefersDarkMode = () => 
  window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;

export const useThemeStore = create<PersistentState>()(
  persist(
    (set) => ({
      // Initialize with system preference
      darkMode: prefersDarkMode(),
      toggleDarkMode: () => set((state) => ({ darkMode: !state.darkMode })),
      setSystemPreference: () => set({ darkMode: prefersDarkMode() }),
    }),
    {
      name: 'theme-storage',
    }
  )
);
