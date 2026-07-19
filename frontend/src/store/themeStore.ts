/** 主题状态管理（深色模式） */
import { create } from 'zustand';

interface ThemeState {
  isDark: boolean;
  toggle: () => void;
  setDark: (dark: boolean) => void;
}

function getInitialTheme(): boolean {
  try {
    const saved = localStorage.getItem('theme-dark');
    if (saved !== null) return saved === 'true';
    // 跟随系统
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  } catch {
    return false;
  }
}

export const useThemeStore = create<ThemeState>((set) => ({
  isDark: getInitialTheme(),
  toggle: () =>
    set((state) => {
      const next = !state.isDark;
      localStorage.setItem('theme-dark', String(next));
      document.documentElement.setAttribute('data-theme', next ? 'dark' : 'light');
      return { isDark: next };
    }),
  setDark: (dark) => {
    localStorage.setItem('theme-dark', String(dark));
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    set({ isDark: dark });
  },
}));
