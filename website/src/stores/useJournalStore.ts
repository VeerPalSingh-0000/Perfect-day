import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { JournalEntry, JournalMood } from "@/types";
import {
  listenToJournalEntries,
  saveJournalEntry,
  deleteJournalEntryFromCloud,
} from "@/lib/db";
import { getTodayDateString } from "@/lib/utils";

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function getJournalStreak(entries: JournalEntry[]): number {
  if (!entries.length) return 0;
  const uniqueDates = new Set(entries.map((e) => e.date));
  const now = new Date();
  now.setHours(0, 0, 0, 0);

  let streak = 0;
  const cursor = new Date(now);

  const toDateStr = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

  // Allow streak to stay alive if today has no entry yet, starting from yesterday.
  if (!uniqueDates.has(toDateStr(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
    if (!uniqueDates.has(toDateStr(cursor))) return 0;
  }

  while (uniqueDates.has(toDateStr(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

interface JournalState {
  entries: JournalEntry[];
  activeEntryId: string | null;
  unsubJournals: (() => void) | null;

  initSync: (userId: string) => void;
  setActiveEntry: (entryId: string | null) => void;
  createEntry: (
    userId: string,
    overrides?: Partial<Pick<JournalEntry, "title" | "content" | "mood" | "tags" | "prompt" | "date">>,
  ) => JournalEntry;
  updateEntry: (
    entryId: string,
    updates: Partial<JournalEntry>,
  ) => Promise<void>;
  deleteEntry: (entryId: string) => Promise<void>;
  togglePin: (entryId: string) => Promise<void>;
}

const sortEntries = (entries: JournalEntry[]) =>
  [...entries].sort((a, b) => {
    if (Boolean(a.isPinned) !== Boolean(b.isPinned)) {
      return a.isPinned ? -1 : 1;
    }
    return (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0);
  });

export const useJournalStore = create<JournalState>()(
  persist(
    (set, get) => ({
      entries: [],
      activeEntryId: null,
      unsubJournals: null,

      initSync: (userId) => {
        if (!userId) return;
        const prevUnsub = get().unsubJournals;
        if (prevUnsub) prevUnsub();

        const unsub = listenToJournalEntries(userId, (cloudEntries) => {
          set((state) => {
            const entries = sortEntries(
              cloudEntries.map((entry) => ({
                ...entry,
                userId,
                tags: Array.isArray(entry.tags) ? entry.tags : [],
              })),
            );
            const activeStillExists =
              state.activeEntryId &&
              entries.some((e) => e.id === state.activeEntryId);
            return {
              entries,
              activeEntryId: activeStillExists
                ? state.activeEntryId
                : (entries[0]?.id ?? null),
            };
          });
        });

        set({ unsubJournals: unsub });
      },

      setActiveEntry: (entryId) => set({ activeEntryId: entryId }),

      createEntry: (userId, overrides = {}) => {
        const now = Date.now();
        const id =
          typeof crypto !== "undefined" && crypto.randomUUID
            ? `journal_${crypto.randomUUID()}`
            : `journal_${now}_${Math.random().toString(36).slice(2, 8)}`;

        const content = overrides.content ?? "";
        const entry: JournalEntry = {
          id,
          userId,
          date: overrides.date ?? getTodayDateString(),
          title: overrides.title ?? "",
          content,
          mood: (overrides.mood ?? "reflective") as JournalMood,
          tags: overrides.tags ?? [],
          ...(overrides.prompt ? { prompt: overrides.prompt } : {}),
          isPinned: false,
          wordCount: countWords(content),
          createdAt: now,
          updatedAt: now,
        };

        set((state) => ({
          entries: sortEntries([entry, ...state.entries]),
          activeEntryId: entry.id,
        }));

        saveJournalEntry(entry).catch((error) => {
          console.error("Failed to save journal entry:", error);
        });

        return entry;
      },

      updateEntry: async (entryId, updates) => {
        const existing = get().entries.find((e) => e.id === entryId);
        if (!existing) return;

        const nextContent =
          updates.content !== undefined ? updates.content : existing.content;
        const mergedUpdates: Partial<JournalEntry> = {
          ...updates,
          wordCount: countWords(nextContent),
          updatedAt: Date.now(),
        };

        const updatedEntry: JournalEntry = {
          ...existing,
          ...mergedUpdates,
        };

        set((state) => ({
          entries: sortEntries(
            state.entries.map((e) => (e.id === entryId ? updatedEntry : e)),
          ),
        }));

        await saveJournalEntry(updatedEntry);
      },

      deleteEntry: async (entryId) => {
        const existing = get().entries.find((e) => e.id === entryId);
        if (!existing) return;

        set((state) => {
          const remaining = state.entries.filter((e) => e.id !== entryId);
          return {
            entries: remaining,
            activeEntryId:
              state.activeEntryId === entryId
                ? (remaining[0]?.id ?? null)
                : state.activeEntryId,
          };
        });

        await deleteJournalEntryFromCloud(existing.userId, entryId);
      },

      togglePin: async (entryId) => {
        const existing = get().entries.find((e) => e.id === entryId);
        if (!existing) return;
        await get().updateEntry(entryId, { isPinned: !existing.isPinned });
      },
    }),
    {
      name: "perfect-day-journal-store",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        entries: state.entries,
        activeEntryId: state.activeEntryId,
      }),
    },
  ),
);
