"use client";

import React, { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useAuthStore } from "@/stores/useAuthStore";
import {
  useJournalStore,
  getJournalStreak,
  countWords,
} from "@/stores/useJournalStore";
import { TopAppBar } from "@/components/layout/TopAppBar";
import { BottomNav } from "@/components/layout/BottomNav";
import { JournalEntry, JournalMood } from "@/types";
import { cn, getTodayDateString } from "@/lib/utils";
import {
  DAILY_PROMPTS,
  JOURNAL_MOODS,
  MOOD_MAP,
  SUGGESTED_TAGS,
  formatEntryDateLong,
  formatEntryDateShort,
  formatReadingTime,
} from "@/components/journal/journalMeta";
import {
  JournalEditor,
  JournalEditorHandle,
} from "@/components/journal/JournalEditor";

type SaveStatus = "saved" | "saving" | "dirty" | "error";

export default function JournalPage() {
  const user = useAuthStore((s) => s.user);
  const entries = useJournalStore((s) => s.entries);
  const activeEntryId = useJournalStore((s) => s.activeEntryId);
  const setActiveEntry = useJournalStore((s) => s.setActiveEntry);
  const createEntry = useJournalStore((s) => s.createEntry);
  const updateEntry = useJournalStore((s) => s.updateEntry);
  const deleteEntry = useJournalStore((s) => s.deleteEntry);
  const togglePin = useJournalStore((s) => s.togglePin);

  const [searchQuery, setSearchQuery] = useState("");
  const [moodFilter, setMoodFilter] = useState<JournalMood | "all">("all");
  const [zenMode, setZenMode] = useState(false);
  const [mobileView, setMobileView] = useState<"list" | "editor">("list");
  const [menuOpen, setMenuOpen] = useState(false);
  const [promptIndex, setPromptIndex] = useState(
    () => new Date().getDate() % DAILY_PROMPTS.length,
  );
  const [tagInput, setTagInput] = useState("");
  const [showTagInput, setShowTagInput] = useState(false);

  const [loadedEntryId, setLoadedEntryId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftContent, setDraftContent] = useState("");
  const [draftDate, setDraftDate] = useState(getTodayDateString());
  const [draftMood, setDraftMood] = useState<JournalMood>("reflective");
  const [draftTags, setDraftTags] = useState<string[]>([]);
  const [saveStatus, setSaveStatus] = useState<Exclude<SaveStatus, "dirty">>("saved");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const editorRef = useRef<JournalEditorHandle | null>(null);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const activeEntry: JournalEntry | undefined = useMemo(
    () => entries.find((e) => e.id === activeEntryId),
    [entries, activeEntryId],
  );

  const totalWords = useMemo(
    () => entries.reduce((sum, e) => sum + (e.wordCount || countWords(e.content)), 0),
    [entries],
  );
  const streak = useMemo(() => getJournalStreak(entries), [entries]);
  const todayStr = getTodayDateString();
  const hasTodayEntry = useMemo(
    () => entries.some((e) => e.date === todayStr),
    [entries, todayStr],
  );

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return entries.filter((entry) => {
      if (moodFilter !== "all" && entry.mood !== moodFilter) return false;
      if (!q) return true;
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.content.toLowerCase().includes(q) ||
        entry.date.includes(q) ||
        entry.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [entries, searchQuery, moodFilter]);

  const activeId = activeEntry?.id ?? null;
  if (activeId !== loadedEntryId) {
    setLoadedEntryId(activeId);
    if (activeEntry) {
      setDraftTitle(activeEntry.title || "");
      setDraftContent(activeEntry.content || "");
      setDraftDate(activeEntry.date || getTodayDateString());
      setDraftMood(activeEntry.mood || "reflective");
      setDraftTags(Array.isArray(activeEntry.tags) ? activeEntry.tags : []);
      setSaveStatus("saved");
    } else {
      setDraftTitle("");
      setDraftContent("");
      setDraftTags([]);
      setSaveStatus("saved");
    }
    setConfirmDeleteId(null);
    setShowTagInput(false);
    setMenuOpen(false);
  }

  const hasUnsavedChanges = useMemo(() => {
    if (!activeEntry || loadedEntryId !== activeEntry.id) return false;
    const tagsChanged =
      JSON.stringify(draftTags) !== JSON.stringify(activeEntry.tags || []);
    return (
      draftTitle !== (activeEntry.title || "") ||
      draftContent !== (activeEntry.content || "") ||
      draftDate !== activeEntry.date ||
      draftMood !== activeEntry.mood ||
      tagsChanged
    );
  }, [activeEntry, loadedEntryId, draftTitle, draftContent, draftDate, draftMood, draftTags]);

  const displaySaveStatus: SaveStatus =
    saveStatus === "saving" || saveStatus === "error"
      ? saveStatus
      : hasUnsavedChanges
        ? "dirty"
        : "saved";

  const flushSave = useCallback(
    async (
      entryId: string,
      payload: {
        title: string;
        content: string;
        date: string;
        mood: JournalMood;
        tags: string[];
      },
    ) => {
      setSaveStatus("saving");
      try {
        await updateEntry(entryId, payload);
        setSaveStatus("saved");
      } catch (err) {
        console.error("Journal auto-save error:", err);
        setSaveStatus("error");
      }
    },
    [updateEntry],
  );

  useEffect(() => {
    if (!activeEntry || loadedEntryId !== activeEntry.id || !hasUnsavedChanges) {
      return;
    }
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      flushSave(activeEntry.id, {
        title: draftTitle,
        content: draftContent,
        date: draftDate,
        mood: draftMood,
        tags: draftTags,
      });
    }, 750);
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [
    draftTitle,
    draftContent,
    draftDate,
    draftMood,
    draftTags,
    activeEntry,
    loadedEntryId,
    hasUnsavedChanges,
    flushSave,
  ]);

  // Keyboard shortcuts: Cmd/Ctrl + S to save, Escape to exit focus mode / close menu
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (menuOpen) setMenuOpen(false);
        else if (zenMode) setZenMode(false);
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        if (!activeEntry) return;
        e.preventDefault();
        if (saveTimerRef.current) {
          clearTimeout(saveTimerRef.current);
          saveTimerRef.current = null;
        }
        flushSave(activeEntry.id, {
          title: draftTitle,
          content: draftContent,
          date: draftDate,
          mood: draftMood,
          tags: draftTags,
        });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    activeEntry,
    draftTitle,
    draftContent,
    draftDate,
    draftMood,
    draftTags,
    flushSave,
    menuOpen,
    zenMode,
  ]);

  const handleNewEntry = (usePrompt = false) => {
    if (!user) return;
    const prompt = usePrompt ? DAILY_PROMPTS[promptIndex] : undefined;
    const created = createEntry(user.uid, {
      date: getTodayDateString(),
      mood: "reflective",
      prompt,
      content: "",
      title: "",
    });
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    setActiveEntry(created.id);
    setMobileView("editor");
    setTimeout(() => editorRef.current?.focus(), 80);
  };

  const handleSelectEntry = (entryId: string) => {
    setActiveEntry(entryId);
    setMobileView("editor");
  };

  const handleInsertPrompt = () => {
    editorRef.current?.insertQuote(DAILY_PROMPTS[promptIndex]);
  };

  const handleToolbarAction = (
    action: "bullet" | "quote" | "time" | "gratitude" | "divider",
  ) => {
    if (action === "bullet") editorRef.current?.insertBullet();
    else if (action === "quote") editorRef.current?.insertQuote();
    else if (action === "time") editorRef.current?.insertTime();
    else if (action === "gratitude") editorRef.current?.insertGratitude();
    else if (action === "divider") editorRef.current?.insertDivider();
  };

  const handleAddTag = (raw: string) => {
    const clean = raw
      .trim()
      .toLowerCase()
      .replace(/^#+/, "")
      .replace(/\s+/g, "-")
      .slice(0, 24);
    if (!clean || draftTags.includes(clean) || draftTags.length >= 6) return;
    setDraftTags((prev) => [...prev, clean]);
    setTagInput("");
  };

  const handleRemoveTag = (tag: string) => {
    setDraftTags((prev) => prev.filter((t) => t !== tag));
  };

  const handleExportMarkdown = () => {
    if (!activeEntry) return;
    const title = draftTitle.trim() || "Untitled reflection";
    const md = [
      `# ${title}`,
      "",
      `- **Date:** ${formatEntryDateLong(draftDate)}`,
      `- **Mood:** ${MOOD_MAP[draftMood].label}`,
      draftTags.length ? `- **Tags:** ${draftTags.map((t) => `#${t}`).join(" ")}` : "",
      "",
      "---",
      "",
      draftContent,
    ]
      .filter((line, idx, arr) => !(line === "" && arr[idx - 1] === ""))
      .join("\n");

    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${draftDate}-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "journal"}.md`;
    a.click();
    URL.revokeObjectURL(url);
    setMenuOpen(false);
  };

  const handleDelete = async (entryId: string) => {
    if (confirmDeleteId !== entryId) {
      setConfirmDeleteId(entryId);
      return;
    }
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    try {
      await deleteEntry(entryId);
      setConfirmDeleteId(null);
      setMenuOpen(false);
      setMobileView("list");
    } catch (err) {
      console.error("Failed to delete journal entry:", err);
      setConfirmDeleteId(null);
    }
  };

  const currentMoodMeta = MOOD_MAP[draftMood] || MOOD_MAP.reflective;
  const liveWordCount = countWords(draftContent);

  return (
    <div className="min-h-screen bg-bg text-ink">
      {!zenMode && <TopAppBar variant="title" title="Journal" streak={streak} />}

      <main
        className={cn(
          "mx-auto w-full max-w-[1180px] px-4 sm:px-6 lg:px-10",
          zenMode ? "py-6 md:py-10" : "pt-20 md:pt-24",
        )}
      >
        <div
          className={cn(
            "grid gap-5 items-start",
            zenMode ? "grid-cols-1" : "grid-cols-1 lg:grid-cols-[340px_minmax(0,1fr)]",
          )}
        >
          {/* ================= LEFT RAIL: ENTRIES ================= */}
          {!zenMode && (
            <aside
              className={cn(
                "flex flex-col gap-3 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)]",
                mobileView === "editor" ? "hidden lg:flex" : "flex",
              )}
            >
              {/* Header card */}
              <div className="db-card p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h1 className="font-headline text-xl font-bold text-ink">
                      Journal
                    </h1>
                    <p className="text-[12px] font-medium text-ink-3 mt-0.5 tabular-nums">
                      {entries.length} {entries.length === 1 ? "entry" : "entries"} ·{" "}
                      {totalWords} words
                    </p>
                  </div>
                  <button
                    onClick={() => handleNewEntry(false)}
                    className="btn-primary !min-h-[40px] !px-4"
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      edit_square
                    </span>
                    Write
                  </button>
                </div>
              </div>

              {/* Search */}
              <div className="relative">
                <span className="material-symbols-outlined text-[18px] text-ink-3 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                  search
                </span>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search entries…"
                  className="db-input !min-h-[44px] !pl-10 !pr-9 text-[15px]"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-ink-3 hover:text-ink"
                  >
                    <span className="material-symbols-outlined text-[16px]">
                      close
                    </span>
                  </button>
                )}
              </div>

              {/* Mood filter chips */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                <button
                  onClick={() => setMoodFilter("all")}
                  className={cn(
                    "shrink-0 rounded-full border px-3 py-1 text-[12px] font-semibold transition-colors",
                    moodFilter === "all"
                      ? "border-accent/50 bg-accent/15 text-ink"
                      : "border-line bg-surface-1 text-ink-2 hover:bg-surface-2",
                  )}
                >
                  All
                </button>
                {JOURNAL_MOODS.map((mood) => {
                  const selected = moodFilter === mood.id;
                  return (
                    <button
                      key={mood.id}
                      onClick={() =>
                        setMoodFilter((prev) => (prev === mood.id ? "all" : mood.id))
                      }
                      style={
                        selected
                          ? {
                              backgroundColor: `color-mix(in srgb, ${mood.colorVar} 14%, transparent)`,
                              borderColor: `color-mix(in srgb, ${mood.colorVar} 50%, transparent)`,
                            }
                          : undefined
                      }
                      className={cn(
                        "shrink-0 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] font-semibold transition-colors",
                        selected
                          ? "text-ink"
                          : "border-line bg-surface-1 text-ink-2 hover:bg-surface-2",
                      )}
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: mood.colorVar }}
                      />
                      {mood.label}
                    </button>
                  );
                })}
              </div>

              {/* Entry list */}
              <div className="flex-1 overflow-y-auto space-y-2 pr-0.5 min-h-[200px]">
                {!hasTodayEntry && !searchQuery && moodFilter === "all" && (
                  <button
                    onClick={() => handleNewEntry(true)}
                    className="w-full rounded-2xl border border-dashed border-accent/40 bg-accent/5 p-3.5 text-left transition-colors hover:bg-accent/10"
                  >
                    <p className="text-[12px] font-semibold text-accent mb-1">
                      Today&apos;s prompt
                    </p>
                    <p className="text-[13px] leading-relaxed text-ink-2">
                      {DAILY_PROMPTS[promptIndex]}
                    </p>
                  </button>
                )}

                {filteredEntries.length === 0 ? (
                  <div className="db-card px-5 py-10 text-center">
                    <span className="material-symbols-outlined text-[28px] text-ink-3 mb-2">
                      auto_stories
                    </span>
                    <p className="text-[14px] font-semibold text-ink">
                      {entries.length === 0
                        ? "No entries yet"
                        : "No matching entries"}
                    </p>
                    <p className="text-[13px] text-ink-3 mt-1">
                      {entries.length === 0
                        ? "Tap Write to capture your first thought."
                        : "Try clearing your search or filter."}
                    </p>
                  </div>
                ) : (
                  filteredEntries.map((entry) => {
                    const isSelected = entry.id === activeEntryId;
                    const mood = MOOD_MAP[entry.mood] || MOOD_MAP.reflective;
                    const dateParts = formatEntryDateShort(entry.date);
                    const snippet = entry.content.trim()
                      ? entry.content.replace(/[#>*_`]/g, "").trim().slice(0, 88)
                      : "Empty page — tap to write…";

                    return (
                      <button
                        key={entry.id}
                        onClick={() => handleSelectEntry(entry.id)}
                        className={cn(
                          "w-full text-left rounded-2xl border p-3 flex gap-3 transition-colors",
                          isSelected
                            ? "border-accent/45 bg-surface-2"
                            : "border-line bg-surface-1 hover:bg-surface-2",
                        )}
                      >
                        <div className="shrink-0 w-11 h-12 rounded-xl bg-bg border border-line flex flex-col items-center justify-center">
                          <span className="text-[11px] font-semibold text-ink-3 leading-none">
                            {dateParts.month}
                          </span>
                          <span className="font-headline text-[16px] font-bold text-ink leading-tight tabular-nums">
                            {dateParts.day}
                          </span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-[14px] font-semibold text-ink truncate">
                              {entry.title.trim() || "Untitled reflection"}
                            </p>
                            <div className="flex items-center gap-1 shrink-0">
                              {entry.isPinned && (
                                <span
                                  className="material-symbols-outlined text-[14px] text-warning"
                                  style={{ fontVariationSettings: "'FILL' 1" }}
                                  aria-label="Pinned"
                                >
                                  push_pin
                                </span>
                              )}
                              <span
                                className="h-2 w-2 rounded-full"
                                style={{ backgroundColor: mood.colorVar }}
                                title={mood.label}
                              />
                            </div>
                          </div>
                          <p className="text-[13px] text-ink-3 line-clamp-1 mt-0.5">
                            {snippet}
                          </p>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </aside>
          )}

          {/* ================= RIGHT PANE: EDITOR ================= */}
          <section
            className={cn(
              "min-h-[calc(100vh-8rem)]",
              mobileView === "list" ? "hidden lg:flex lg:flex-col" : "flex flex-col",
            )}
          >
            <AnimatePresence mode="wait">
              {!activeEntry ? (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="db-card flex-1 flex flex-col items-center justify-center p-8 sm:p-14 text-center"
                >
                  <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/12 text-accent">
                    <span className="material-symbols-outlined text-[28px]">
                      menu_book
                    </span>
                  </div>
                  <h2 className="font-headline text-2xl font-bold text-ink mb-2">
                    A quiet space to think
                  </h2>
                  <p className="text-[15px] text-ink-2 max-w-md mb-6">
                    Private to your account. Entries auto-save as you write.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <button
                      onClick={() => handleNewEntry(false)}
                      className="btn-primary"
                    >
                      Start writing
                    </button>
                    <button
                      onClick={() => handleNewEntry(true)}
                      className="btn-secondary"
                    >
                      Use today&apos;s prompt
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key={activeEntry.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.16 }}
                  style={{
                    backgroundImage: `linear-gradient(180deg, ${currentMoodMeta.tintStyle} 0%, transparent 180px)`,
                  }}
                  className={cn(
                    "db-card flex-1 flex flex-col overflow-hidden",
                    zenMode ? "mx-auto w-full max-w-[760px]" : "w-full",
                  )}
                >
                  {/* Toolbar */}
                  <div className="flex items-center justify-between gap-2 border-b border-line px-4 sm:px-6 py-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <button
                        onClick={() => setMobileView("list")}
                        aria-label="Back to entries"
                        className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-xl text-ink-2 hover:bg-surface-2 hover:text-ink"
                      >
                        <span className="material-symbols-outlined text-[20px]">
                          arrow_back
                        </span>
                      </button>

                      <label className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-bg px-2.5 py-1.5 text-[13px] font-medium text-ink-2 cursor-pointer hover:border-line-strong">
                        <span className="material-symbols-outlined text-[15px] text-ink-3">
                          calendar_today
                        </span>
                        <input
                          type="date"
                          value={draftDate}
                          onChange={(e) => setDraftDate(e.target.value)}
                          className="bg-transparent text-[13px] focus:outline-none cursor-pointer"
                        />
                      </label>

                      <span
                        aria-live="polite"
                        className={cn(
                          "hidden sm:inline-flex items-center gap-1.5 text-[12px] font-semibold",
                          displaySaveStatus === "error"
                            ? "text-danger"
                            : displaySaveStatus === "saving" ||
                                displaySaveStatus === "dirty"
                              ? "text-accent"
                              : "text-ink-3",
                        )}
                      >
                        <span
                          className={cn(
                            "h-1.5 w-1.5 rounded-full",
                            displaySaveStatus === "error"
                              ? "bg-danger"
                              : displaySaveStatus === "saving" ||
                                  displaySaveStatus === "dirty"
                                ? "bg-accent"
                                : "bg-success",
                          )}
                        />
                        {displaySaveStatus === "saving"
                          ? "Saving…"
                          : displaySaveStatus === "dirty"
                            ? "Unsaved"
                            : displaySaveStatus === "error"
                              ? "Couldn't save. Kept on this device."
                              : "Saved"}
                      </span>
                    </div>

                    <div className="relative flex items-center gap-1">
                      {displaySaveStatus === "error" && (
                        <button
                          onClick={() =>
                            flushSave(activeEntry.id, {
                              title: draftTitle,
                              content: draftContent,
                              date: draftDate,
                              mood: draftMood,
                              tags: draftTags,
                            })
                          }
                          className="btn-secondary !min-h-[32px] !px-3 text-[12px]"
                        >
                          Retry
                        </button>
                      )}

                      <button
                        onClick={() => togglePin(activeEntry.id)}
                        aria-label={activeEntry.isPinned ? "Unpin entry" : "Pin entry"}
                        className={cn(
                          "inline-flex h-9 w-9 items-center justify-center rounded-xl transition-colors",
                          activeEntry.isPinned
                            ? "bg-warning/12 text-warning"
                            : "text-ink-3 hover:bg-surface-2 hover:text-ink",
                        )}
                      >
                        <span
                          className="material-symbols-outlined text-[19px]"
                          style={{
                            fontVariationSettings: activeEntry.isPinned
                              ? "'FILL' 1"
                              : "'FILL' 0",
                          }}
                        >
                          push_pin
                        </span>
                      </button>

                      <button
                        onClick={() => setZenMode((z) => !z)}
                        aria-label={zenMode ? "Exit focus mode" : "Focus mode"}
                        title={zenMode ? "Exit focus mode (Esc)" : "Focus mode"}
                        className={cn(
                          "hidden lg:inline-flex h-9 w-9 items-center justify-center rounded-xl transition-colors",
                          zenMode
                            ? "bg-accent/15 text-accent"
                            : "text-ink-3 hover:bg-surface-2 hover:text-ink",
                        )}
                      >
                        <span className="material-symbols-outlined text-[19px]">
                          {zenMode ? "close_fullscreen" : "open_in_full"}
                        </span>
                      </button>

                      <button
                        onClick={() => {
                          setMenuOpen((o) => !o);
                          setConfirmDeleteId(null);
                        }}
                        aria-label="Entry options"
                        aria-expanded={menuOpen}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-ink-3 hover:bg-surface-2 hover:text-ink transition-colors"
                      >
                        <span className="material-symbols-outlined text-[20px]">
                          more_horiz
                        </span>
                      </button>

                      {/* Overflow Menu (Export & Delete) */}
                      <AnimatePresence>
                        {menuOpen && (
                          <motion.div
                            initial={{ opacity: 0, y: -4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -4 }}
                            transition={{ duration: 0.12 }}
                            className="absolute right-0 top-11 z-30 w-48 rounded-xl border border-line bg-surface-3 p-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.4)]"
                          >
                            <button
                              onClick={handleExportMarkdown}
                              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[14px] font-medium text-ink hover:bg-surface-2"
                            >
                              <span className="material-symbols-outlined text-[18px] text-ink-2">
                                download
                              </span>
                              Export Markdown
                            </button>
                            <button
                              onClick={() => handleDelete(activeEntry.id)}
                              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[14px] font-medium text-danger hover:bg-surface-2"
                            >
                              <span className="material-symbols-outlined text-[18px]">
                                delete
                              </span>
                              {confirmDeleteId === activeEntry.id
                                ? "Confirm delete"
                                : "Delete entry"}
                            </button>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>

                  {/* Writing Area */}
                  <div className="flex-1 overflow-y-auto px-5 sm:px-9 py-7">
                    <div className="mx-auto max-w-[68ch]">
                      <p className="text-[13px] font-medium text-ink-3 mb-2">
                        {formatEntryDateLong(draftDate)}
                      </p>

                      <input
                        type="text"
                        value={draftTitle}
                        onChange={(e) => setDraftTitle(e.target.value)}
                        placeholder="Title"
                        className="w-full bg-transparent font-headline text-2xl sm:text-[28px] font-bold tracking-tight text-ink placeholder:text-ink-3/60 focus:outline-none mb-4"
                      />

                      {/* Mood Selector */}
                      <div className="flex flex-wrap items-center gap-1.5 mb-5">
                        {JOURNAL_MOODS.map((mood) => {
                          const selected = draftMood === mood.id;
                          return (
                            <button
                              key={mood.id}
                              onClick={() => setDraftMood(mood.id)}
                              style={
                                selected
                                  ? {
                                      backgroundColor: `color-mix(in srgb, ${mood.colorVar} 14%, transparent)`,
                                      borderColor: `color-mix(in srgb, ${mood.colorVar} 50%, transparent)`,
                                    }
                                  : undefined
                              }
                              className={cn(
                                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-semibold transition-colors",
                                selected
                                  ? "text-ink"
                                  : "border-line bg-surface-1 text-ink-2 hover:bg-surface-2",
                              )}
                            >
                              <span
                                className="material-symbols-outlined text-[15px]"
                                style={{
                                  color: selected ? mood.colorVar : undefined,
                                  fontVariationSettings: selected
                                    ? "'FILL' 1"
                                    : "'FILL' 0",
                                }}
                              >
                                {mood.icon}
                              </span>
                              {mood.label}
                            </button>
                          );
                        })}
                      </div>

                      {/* Prompt */}
                      <div className="mb-6 flex items-start justify-between gap-3 rounded-xl border border-line bg-surface-2/60 px-4 py-3">
                        <p className="text-[14px] text-ink-2 leading-relaxed">
                          {activeEntry.prompt || DAILY_PROMPTS[promptIndex]}
                        </p>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={handleInsertPrompt}
                            className="btn-secondary !min-h-[32px] !px-3 text-[12px]"
                          >
                            Use
                          </button>
                          <button
                            onClick={() =>
                              setPromptIndex((i) => (i + 1) % DAILY_PROMPTS.length)
                            }
                            aria-label="Another prompt"
                            className="btn-ghost !min-h-[32px] !px-2 text-[12px]"
                          >
                            Another
                          </button>
                        </div>
                      </div>

                      {/* Formatting Bar */}
                      <div className="flex items-center gap-1 mb-4 pb-2.5 border-b border-line overflow-x-auto">
                        {(
                          [
                            { id: "bullet", label: "Bullet", icon: "format_list_bulleted" },
                            { id: "quote", label: "Quote", icon: "format_quote" },
                            { id: "time", label: "Time", icon: "schedule" },
                            { id: "gratitude", label: "Gratitude", icon: "favorite" },
                            { id: "divider", label: "Divider", icon: "horizontal_rule" },
                          ] as const
                        ).map((tool) => (
                          <button
                            key={tool.id}
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => handleToolbarAction(tool.id)}
                            className="btn-ghost !min-h-[32px] !px-2.5 shrink-0 text-[12px]"
                          >
                            <span className="material-symbols-outlined text-[16px]">
                              {tool.icon}
                            </span>
                            {tool.label}
                          </button>
                        ))}
                      </div>

                      <JournalEditor
                        key={activeEntry.id}
                        ref={editorRef}
                        entryId={activeEntry.id}
                        initialContent={activeEntry.content || ""}
                        placeholder="Start writing…"
                        onChange={setDraftContent}
                      />

                      {/* Tags */}
                      <div className="mt-8 pt-4 border-t border-line flex flex-wrap items-center gap-2">
                        {draftTags.map((tag) => (
                          <span
                            key={tag}
                            className="inline-flex items-center gap-1 rounded-full border border-accent/35 bg-accent/10 px-3 py-1 text-[12px] font-semibold text-ink"
                          >
                            #{tag}
                            <button
                              onClick={() => handleRemoveTag(tag)}
                              aria-label={`Remove tag ${tag}`}
                              className="text-ink-3 hover:text-ink"
                            >
                              <span className="material-symbols-outlined text-[14px]">
                                close
                              </span>
                            </button>
                          </span>
                        ))}

                        {showTagInput ? (
                          <input
                            type="text"
                            autoFocus
                            value={tagInput}
                            onChange={(e) => setTagInput(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === ",") {
                                e.preventDefault();
                                handleAddTag(tagInput);
                              } else if (e.key === "Escape") {
                                setShowTagInput(false);
                                setTagInput("");
                              }
                            }}
                            onBlur={() => {
                              if (tagInput.trim()) handleAddTag(tagInput);
                              setShowTagInput(false);
                            }}
                            placeholder="Tag name"
                            className="rounded-full border border-accent bg-surface-2 px-3 py-1 text-[12px] text-ink focus:outline-none w-28"
                          />
                        ) : (
                          <button
                            onClick={() => setShowTagInput(true)}
                            className="inline-flex items-center gap-1 rounded-full border border-dashed border-line-strong px-3 py-1 text-[12px] font-semibold text-ink-2 hover:text-ink hover:bg-surface-2 transition-colors"
                          >
                            <span className="material-symbols-outlined text-[14px]">
                              add
                            </span>
                            Add tag
                          </button>
                        )}

                        {draftTags.length < 3 &&
                          SUGGESTED_TAGS.filter((t) => !draftTags.includes(t))
                            .slice(0, 3)
                            .map((tag) => (
                              <button
                                key={tag}
                                onClick={() => handleAddTag(tag)}
                                className="text-[12px] text-ink-3 hover:text-accent transition-colors"
                              >
                                +{tag}
                              </button>
                            ))}
                      </div>
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-between border-t border-line px-5 sm:px-6 py-2.5 text-[12px] font-medium text-ink-3 tabular-nums">
                    <span>
                      {liveWordCount} words · {formatReadingTime(liveWordCount)}
                    </span>
                    <span className="hidden sm:inline">
                      Private to your account
                    </span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </section>
        </div>
      </main>

      {!zenMode && <BottomNav />}
    </div>
  );
}
