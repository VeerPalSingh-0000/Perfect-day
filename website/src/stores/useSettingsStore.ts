import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { listenToUserProfile, updateUserProfile } from "@/lib/db";

export type PriorityMode = "basic" | "advanced";

interface SettingsState {
  priorityMode: PriorityMode;
  wakeHour: number;
  sleepHour: number;
  userId: string | null;
  unsubSettings: (() => void) | null;
  initSync: (userId: string) => void;
  setPriorityMode: (mode: PriorityMode) => void;
  togglePriorityMode: () => void;
  setDaySchedule: (wakeHour: number, sleepHour: number) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      priorityMode: "basic",
      wakeHour: 6,
      sleepHour: 23,
      userId: null,
      unsubSettings: null,

      initSync: (userId) => {
        if (!userId) return;
        const prev = get().unsubSettings;
        if (prev) prev();

        set({ userId });

        const unsub = listenToUserProfile(userId, (profile) => {
          if (!profile) return;
          const updates: Partial<SettingsState> = {};
          if (
            typeof profile.wakeHour === "number" &&
            profile.wakeHour >= 0 &&
            profile.wakeHour <= 23
          ) {
            updates.wakeHour = profile.wakeHour;
          }
          if (
            typeof profile.sleepHour === "number" &&
            profile.sleepHour >= 0 &&
            profile.sleepHour <= 23
          ) {
            updates.sleepHour = profile.sleepHour;
          }
          if (
            profile.priorityMode === "basic" ||
            profile.priorityMode === "advanced"
          ) {
            updates.priorityMode = profile.priorityMode;
          }
          if (Object.keys(updates).length > 0) {
            set(updates);
          }
        });

        set({ unsubSettings: unsub });
      },

      setPriorityMode: (mode) => {
        set({ priorityMode: mode });
        const userId = get().userId;
        if (userId) {
          updateUserProfile(userId, { priorityMode: mode }).catch((err) => {
            console.error("Failed to sync priorityMode:", err);
          });
        }
      },

      togglePriorityMode: () => {
        const nextMode: PriorityMode =
          get().priorityMode === "basic" ? "advanced" : "basic";
        get().setPriorityMode(nextMode);
      },

      setDaySchedule: (wakeHour, sleepHour) => {
        set({ wakeHour, sleepHour });
        const userId = get().userId;
        if (userId) {
          updateUserProfile(userId, { wakeHour, sleepHour }).catch((err) => {
            console.error("Failed to sync day schedule:", err);
          });
        }
      },
    }),
    {
      name: "perfect-day-settings-store",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        priorityMode: state.priorityMode,
        wakeHour: state.wakeHour,
        sleepHour: state.sleepHour,
      }),
    },
  ),
);
