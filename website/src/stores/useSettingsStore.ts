import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type PriorityMode = 'basic' | 'advanced';

interface SettingsState {
  priorityMode: PriorityMode;
  wakeHour: number;
  sleepHour: number;
  setPriorityMode: (mode: PriorityMode) => void;
  togglePriorityMode: () => void;
  setDaySchedule: (wakeHour: number, sleepHour: number) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      priorityMode: 'basic',
      wakeHour: 6,
      sleepHour: 23,
      setPriorityMode: (mode) => set({ priorityMode: mode }),
      togglePriorityMode: () => set((state) => ({ priorityMode: state.priorityMode === 'basic' ? 'advanced' : 'basic' })),
      setDaySchedule: (wakeHour, sleepHour) => set({ wakeHour, sleepHour }),
    }),
    {
      name: "perfect-day-settings-store",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
