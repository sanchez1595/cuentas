import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

interface AppState {
  theme: 'light' | 'dark' | 'system';
  sidebarOpen: boolean;
  selectedYear: number;
  selectedMonth: number;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  setSelectedYear: (year: number) => void;
  setSelectedMonth: (month: number) => void;
  setSelectedPeriod: (year: number, month: number) => void;
}

const now = new Date();

export const useAppStore = create<AppState>()(
  devtools(
    persist(
      (set) => ({
        theme: 'system',
        sidebarOpen: true,
        selectedYear: now.getFullYear(),
        selectedMonth: now.getMonth() + 1,
        setTheme: (theme) => set({ theme }),
        toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
        setSidebarOpen: (open) => set({ sidebarOpen: open }),
        setSelectedYear: (year) => set({ selectedYear: year }),
        setSelectedMonth: (month) => set({ selectedMonth: month }),
        setSelectedPeriod: (year, month) => set({ selectedYear: year, selectedMonth: month }),
      }),
      {
        name: 'app-storage',
        partialize: (state) => ({
          theme: state.theme,
          selectedYear: state.selectedYear,
          selectedMonth: state.selectedMonth,
        }),
      },
    ),
  ),
);
