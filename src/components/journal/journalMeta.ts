import { JournalMood } from "@/types";

export interface MoodConfig {
  id: JournalMood;
  label: string;
  icon: string;
  colorVar: string;
  tintStyle: string;
}

export const JOURNAL_MOODS: MoodConfig[] = [
  {
    id: "radiant",
    label: "Radiant",
    icon: "wb_sunny",
    colorVar: "var(--warning)",
    tintStyle: "color-mix(in srgb, var(--warning) 6%, transparent)",
  },
  {
    id: "focused",
    label: "Focused",
    icon: "center_focus_strong",
    colorVar: "var(--accent)",
    tintStyle: "color-mix(in srgb, var(--accent) 6%, transparent)",
  },
  {
    id: "calm",
    label: "Calm",
    icon: "spa",
    colorVar: "var(--success)",
    tintStyle: "color-mix(in srgb, var(--success) 6%, transparent)",
  },
  {
    id: "grateful",
    label: "Grateful",
    icon: "favorite",
    colorVar: "var(--rose)",
    tintStyle: "color-mix(in srgb, var(--rose) 6%, transparent)",
  },
  {
    id: "reflective",
    label: "Reflective",
    icon: "nights_stay",
    colorVar: "var(--info)",
    tintStyle: "color-mix(in srgb, var(--info) 6%, transparent)",
  },
  {
    id: "drained",
    label: "Drained",
    icon: "cloud",
    colorVar: "var(--text-3)",
    tintStyle: "color-mix(in srgb, var(--text-3) 6%, transparent)",
  },
];

export const MOOD_MAP: Record<JournalMood, MoodConfig> = JOURNAL_MOODS.reduce(
  (acc, mood) => {
    acc[mood.id] = mood;
    return acc;
  },
  {} as Record<JournalMood, MoodConfig>,
);

export const DAILY_PROMPTS: string[] = [
  "What gave you quiet energy today — and what drained it?",
  "One small moment from today you want to remember next year.",
  "What truth have you been postponing, and what is the gentlest first step?",
  "Write down three things that felt effortless or deeply right today.",
  "If today had a chapter title, what would it be and why?",
  "What did you learn about your own patience, focus, or ambition today?",
  "Who or what are you unexpectedly grateful for right now?",
  "What deserves less of your attention tomorrow?",
];

export const SUGGESTED_TAGS = [
  "reflection",
  "gratitude",
  "win",
  "lesson",
  "ideas",
  "clarity",
];

export function formatEntryDateLong(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return dateStr;
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function formatEntryDateShort(dateStr: string): {
  day: string;
  month: string;
  weekday: string;
} {
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return { day: "--", month: "---", weekday: "---" };
  const date = new Date(y, m - 1, d);
  return {
    day: String(d).padStart(2, "0"),
    month: date.toLocaleDateString("en-US", { month: "short" }),
    weekday: date.toLocaleDateString("en-US", { weekday: "short" }),
  };
}

export function formatReadingTime(words: number): string {
  if (words === 0) return "0 min read";
  const mins = Math.max(1, Math.ceil(words / 200));
  return `${mins} min read`;
}

export function formatRelativeSaveTime(timestamp: number): string {
  const diffSec = Math.floor((Date.now() - timestamp) / 1000);
  if (diffSec < 10) return "just now";
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const d = new Date(timestamp);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}
