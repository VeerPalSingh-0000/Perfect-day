"use client";

import React, { useEffect, useState, useRef } from "react";
import { useAuthStore } from "@/stores/useAuthStore";
import { useDataStore, isHabitValidForDate } from "@/stores/useDataStore";
import { useSettingsStore } from "@/stores/useSettingsStore";
import { useTargetStore } from "@/stores/useTargetStore";
import { TopAppBar } from "@/components/layout/TopAppBar";
import { BottomNav } from "@/components/layout/BottomNav";
import { Reorder } from "framer-motion";

import { AddTaskModal } from "@/components/ui/AddTaskModal";

import { useTrackerStore } from "@/stores/useTrackerStore";
import { trackerDb } from "@/lib/tracker-db";
import {
  collection,
  query as fsQuery,
  where as fsWhere,
  onSnapshot,
} from "firebase/firestore";
import {
  addTask as dbAddTask,
  updateTask,
  deleteTask as dbDeleteTask,
  saveDayRecord,
  saveDailyIntention,
} from "@/lib/db";
import { deleteField } from "firebase/firestore";
import { Task, DayRecord } from "@/types";
import {
  calculateDayRating,
  getRatingDetails,
  getTimeBasedGreeting,
  getTodayDateString,
  calculateCompletionPercentage,
  cn,
} from "@/lib/utils";
import { getQuoteOfDay } from "@/lib/quotes";
import { useAchievementStore } from "@/stores/useAchievementStore";
import { AchievementCelebration } from "@/components/ui/AchievementCelebration";
import { DayArc } from "@/components/ui/DayArc";
import { useToastStore } from "@/components/ui/Toast";
import Link from "next/link";

const getCategoryBadgeStyles = (category: string) => {
  switch (category?.toLowerCase()) {
    case "work":
      return "border-violet-500/25 bg-violet-500/10 text-violet-300";
    case "learning":
      return "border-[#7cf6ec]/25 bg-[#7cf6ec]/10 text-[#7cf6ec]";
    case "personal":
      return "border-orange-500/25 bg-orange-500/10 text-orange-300";
    case "health":
    case "fitness":
      return "border-emerald-500/25 bg-emerald-500/10 text-emerald-300";
    default:
      return "border-white/10 bg-white/5 text-[#8E8D99]";
  }
};

export default function TodayPage() {
  const user = useAuthStore((s) => s.user);
  const firstName = user?.displayName?.split(" ")[0] || "User";

  const tasks = useDataStore((s) => s.tasks);
  const records = useDataStore((s) => s.records);
  const todayFocus = useDataStore((s) => s.todayFocus);
  const {
    addTask,
    deleteTask,
    toggleTaskCompletion,
    setTodayFocus,
    reorderTasks,
  } = useDataStore.getState();
  const unlockAchievement = useAchievementStore((s) => s.unlockAchievement);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [quickAddTitle, setQuickAddTitle] = useState("");
  const showToast = useToastStore((s) => s.show);

  // Open Add Task modal when navigated from mobile BottomNav center + button
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("new") === "1") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setEditingTask(null);
      setIsModalOpen(true);
      window.history.replaceState({}, "", "/today");
    }
  }, []);

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const title = quickAddTitle.trim();
    if (!title || !user) return;
    setQuickAddTitle("");
    const newTask: Task = {
      id: Date.now().toString(36) + Math.random().toString(36).substring(2),
      userId: user.uid,
      title,
      category: "personal",
      isCompleted: false,
      isHabit: false,
      date: todayDateStr,
      order: tasks.length,
      createdAt: Date.now(),
    };
    addTask(newTask);
    dbAddTask(newTask).catch((error) => {
      console.error("Failed to quick-add task:", error);
      deleteTask(newTask.id);
    });
  };
  const [deletingTaskId, setDeletingTaskId] = useState<string | null>(null);
  const [deleteConfirmation, setDeleteConfirmation] = useState<{
    taskId: string;
  } | null>(null);

  // FocusFlow live durations map
  const [durationMap, setDurationMap] = useState<Record<string, number>>({});

  // Hold-to-drag state
  const [dragEnabledTaskId, setDragEnabledTaskId] = useState<string | null>(
    null,
  );
  const holdTimerRef = useRef<NodeJS.Timeout | null>(null);
  const holdingTaskRef = useRef<string | null>(null);

  const todayDateStr = getTodayDateString();
  const todayDisplay = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
  const greeting = getTimeBasedGreeting();
  const quote = getQuoteOfDay();
  const [localFocus, setLocalFocus] = useState(todayFocus);
  const [isEditingFocus, setIsEditingFocus] = useState(false);
  const [prevCloudFocus, setPrevCloudFocus] = useState(todayFocus);
  const focusSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sync incoming daily intention from other devices when not actively typing
  if (todayFocus !== prevCloudFocus) {
    setPrevCloudFocus(todayFocus);
    if (!isEditingFocus) {
      setLocalFocus(todayFocus);
    }
  }

  // Ref to always have latest tasks in the FocusFlow background listener without dependency loops
  const tasksRef = useRef(tasks);
  useEffect(() => {
    tasksRef.current = tasks;
  }, [tasks]);

  const priorityMode = useSettingsStore((s) => s.priorityMode);

  // Derived state
  const completedTasks = tasks.filter((t) => t.isCompleted).length;
  const totalTasks = tasks.length;
  const completionPercentage = calculateCompletionPercentage(
    tasks,
    priorityMode,
  );

  const rating = calculateDayRating(
    totalTasks === 0 ? 0 : completionPercentage,
  );
  const ratingInfo = getRatingDetails(totalTasks === 0 ? "none" : rating);

  // Streak calculation from records (already in memory)
  let streak = 0;
  let perfectDays = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const checkDate = new Date(today);
  checkDate.setDate(checkDate.getDate() - 1);

  records.forEach((r) => {
    if (r.completionPercentage === 100) perfectDays++;
  });

  let checking = true;
  while (checking) {
    const dateStr = checkDate.toLocaleDateString("en-CA");
    const record = records.find((r) => r.date === dateStr);
    if (record && record.completionPercentage >= 80) {
      streak++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      checking = false;
    }
  }

  const displayStreak = completionPercentage >= 80 ? streak + 1 : streak;
  const displayPerfectDays =
    completionPercentage === 100 ? perfectDays + 1 : perfectDays;

  // --- 3A. Achievement Monitoring ---
  useEffect(() => {
    // 1. One Hundred Club
    const totalLifetimeTasks =
      records.reduce((acc, r) => acc + r.completedTasks, 0) + completedTasks;
    if (totalLifetimeTasks >= 100) {
      unlockAchievement({
        id: "tasks_100",
        title: "Century Club",
        description:
          "You've crushed 100 tasks. Consistency is your middle name.",
        icon: "🏆",
        type: "stat",
      });
    }

    // 2. Early Bird (All tasks done before noon)
    if (totalTasks > 0 && completionPercentage === 100) {
      const allDoneBeforeNoon = tasks.every((t) => {
        if (!t.completedAt) return false;
        const hour = new Date(t.completedAt).getHours();
        return hour < 12;
      });
      if (allDoneBeforeNoon) {
        unlockAchievement({
          id: "early_bird",
          title: "Early Bird",
          description: "Finished your entire day before noon? Incredible.",
          icon: "🐦",
          type: "milestone",
        });
      }
    }

    // 3. Streaks
    if (displayStreak >= 7) {
      unlockAchievement({
        id: "streak_7",
        title: "Relentless Week",
        description: "A full week of 80%+ performance. You're on fire.",
        icon: "🔥",
        type: "streak",
      });
    }
    if (displayStreak >= 30) {
      unlockAchievement({
        id: "streak_30",
        title: "Unstoppable Month",
        description:
          "30 days of excellence. This isn't a fluke, it's a lifestyle.",
        icon: "💎",
        type: "streak",
      });
    }

    // 4. First Perfect Day
    if (completionPercentage === 100) {
      unlockAchievement({
        id: "first_perfect",
        title: "The Perfect Day",
        description:
          "You finished every single task on your list. 100% absolute power.",
        icon: "🌟",
        type: "milestone",
      });
    }
  }, [
    completionPercentage,
    completedTasks,
    totalTasks,
    displayStreak,
    records,
    tasks,
    unlockAchievement,
  ]);

  // Debounced auto-save
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (!user || totalTasks === 0) return;

    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
        const record: DayRecord = {
          id: `${user.uid}_${todayDateStr}`,
          userId: user.uid,
          date: todayDateStr,
          totalTasks,
          completedTasks,
          completionPercentage,
          rating: calculateDayRating(completionPercentage),
          tasks,
          createdAt: Date.now(),
        };
        saveDayRecord(record).catch((error) => {
          console.error("Failed to save day record:", error);
        });
      }, 2000);

      return () => {
        if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      };
    }, [
      tasks,
      user,
      todayDateStr,
      totalTasks,
      completedTasks,
      completionPercentage,
    ]);

  const focusTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Auto-resize daily intention textarea so long text wraps cleanly on all devices
  useEffect(() => {
    const el = focusTextareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [localFocus]);

  const handleFocusChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setLocalFocus(val);
    setTodayFocus(val);
    if (!user) return;
    if (focusSaveTimerRef.current) clearTimeout(focusSaveTimerRef.current);
    focusSaveTimerRef.current = setTimeout(() => {
      saveDailyIntention(user.uid, todayDateStr, val).catch((error) => {
        console.error("Failed to sync daily intention:", error);
      });
    }, 500);
  };

  const handleSubmitTask = async (
    taskData: Partial<Task> & { id?: string },
  ) => {
    if (!user) return;

    if (taskData.id) {
      // Edit mode
      const updates: Partial<Task> = {
        title: taskData.title,
        category: taskData.category,
        isHabit: taskData.isHabit,
      };

      if (taskData.priority) {
        updates.priority = taskData.priority;
      }

      if ("targetTime" in taskData) {
        if (taskData.targetTime) {
          updates.targetTime = taskData.targetTime;
        } else {
          updates.targetTime = deleteField() as any;
        }
      }

      if (taskData.isHabit && taskData.frequency) {
        updates.frequency = taskData.frequency;
      } else {
        updates.frequency = deleteField() as any;
      }

      if (taskData.linkedTrackItIds) {
        updates.linkedTrackItIds = taskData.linkedTrackItIds;
      } else {
        updates.linkedTrackItIds = [];
      }

      const originalTask = tasks.find((t) => t.id === taskData.id);
      let newDateStr = todayDateStr;

      if (updates.isHabit && originalTask) {
        const mergedTask = { ...originalTask, ...updates } as Task;
        // Check if the modified habit is not valid for today
        if (!isHabitValidForDate(mergedTask, todayDateStr)) {
          let diff = 1;
          while (diff <= 14) {
            const checkDate = new Date();
            checkDate.setDate(checkDate.getDate() + diff);
            const candidateStr = `${checkDate.getFullYear()}-${String(checkDate.getMonth() + 1).padStart(2, "0")}-${String(checkDate.getDate()).padStart(2, "0")}`;

            if (isHabitValidForDate(mergedTask, candidateStr)) {
              newDateStr = candidateStr;
              break;
            }
            diff++;
          }
        }
      }

      if (newDateStr !== todayDateStr) {
        updates.date = newDateStr;
        useDataStore.setState((state) => ({
          tasks: state.tasks.filter((t) => t.id !== taskData.id),
        }));
      } else {
        useDataStore.setState((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === taskData.id ? { ...t, ...updates } : t,
          ),
        }));
      }

      try {
        await updateTask(user.uid, taskData.id, updates);
      } catch (error) {
        console.error("Failed to edit task:", error);
      }
    } else {
      // Add mode
      const newTask: Task = {
        id: Date.now().toString(36) + Math.random().toString(36).substring(2),
        userId: user.uid,
        title: taskData.title || "",
        category: taskData.category || "work",
        isCompleted: false,
        isHabit: taskData.isHabit || false,
        date: todayDateStr,
        order: tasks.length,
        createdAt: Date.now(),
      };

      if (taskData.priority) {
        newTask.priority = taskData.priority;
      }
      if (taskData.targetTime) {
        newTask.targetTime = taskData.targetTime;
      }

      if (taskData.isHabit && taskData.frequency) {
        newTask.frequency = taskData.frequency;
      }

      if (taskData.linkedTrackItIds) {
        newTask.linkedTrackItIds = taskData.linkedTrackItIds;
      }

      let newDateStr = todayDateStr;
      if (newTask.isHabit) {
        if (!isHabitValidForDate(newTask, todayDateStr)) {
          let diff = 1;
          while (diff <= 14) {
            const checkDate = new Date();
            checkDate.setDate(checkDate.getDate() + diff);
            const candidateStr = `${checkDate.getFullYear()}-${String(checkDate.getMonth() + 1).padStart(2, "0")}-${String(checkDate.getDate()).padStart(2, "0")}`;

            if (isHabitValidForDate(newTask, candidateStr)) {
              newDateStr = candidateStr;
              break;
            }
            diff++;
          }
        }
      }

      if (newDateStr !== todayDateStr) {
        newTask.date = newDateStr;
      } else {
        addTask(newTask);
      }

      dbAddTask(newTask).catch((error) => {
        console.error("Failed to add task:", error);
        if (newDateStr === todayDateStr) deleteTask(newTask.id);
      });
    }
  };

  const handleToggleTask = async (task: Task) => {
    if (!user) return;
    const newCompletedState = !task.isCompleted;
    toggleTaskCompletion(task.id);

    try {
      const updates: Partial<Task> = { isCompleted: newCompletedState };
      if (newCompletedState) {
        updates.completedAt = Date.now();
      }

      await updateTask(user.uid, task.id, updates);
    } catch (error) {
      console.error("Failed to update task:", error);
      toggleTaskCompletion(task.id);
    }
  };

  // Hold-to-drag handlers
  const handleDragHoldStart = (taskId: string) => {
    // Only on mobile devices
    if (typeof window !== "undefined" && window.innerWidth > 640) return;

    holdingTaskRef.current = taskId;
    holdTimerRef.current = setTimeout(() => {
      setDragEnabledTaskId(taskId);
      // Haptic feedback if available
      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        navigator.vibrate(50);
      }
    }, 1000); // 1 second hold
  };

  const handleDragHoldEnd = () => {
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    holdingTaskRef.current = null;
  };

  const handleDragStart = (taskId: string) => {
    // Only allow drag if hold was completed (or on desktop)
    if (typeof window !== "undefined" && window.innerWidth <= 640) {
      if (dragEnabledTaskId !== taskId) {
        return false; // Prevent drag
      }
    }
  };

  const handleDragEnd = () => {
    setDragEnabledTaskId(null);
    handleDragHoldEnd();
  };

  // 1. FocusFlow Background Tracker Sync - Listener only
  const trackerStore = useTrackerStore();
  useEffect(() => {
    if (typeof window !== "undefined") {
      trackerStore.initTrackerAuth();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!trackerStore.isLinked || !trackerStore.trackerUser || !user) return;

    const q = fsQuery(
      collection(trackerDb, "sessions"),
      fsWhere("userId", "==", trackerStore.trackerUser.uid),
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const allSessions = snapshot.docs.map((d) => d.data());
        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0);
        const todayMs = startOfToday.getTime();

        const todaySessions = allSessions.filter((s) => {
          const t = s.createdAt?.toMillis() || s.startTime || 0;
          return t >= todayMs;
        });

        const newDurationMap: Record<string, number> = {};
        todaySessions.forEach((s) => {
          const durationMin = (s.duration || 0) / 60000;
          const ids = [s.projectId, s.topicId, s.subTopicId].filter(Boolean);
          ids.forEach((id) => {
            newDurationMap[id] = (newDurationMap[id] || 0) + durationMin;
          });
        });

        setDurationMap(newDurationMap);

        // Aggregate total focus time today across all unique sessions
        const sessionKeysProcessed = new Set<string>();
        let totalFocusMinutes = 0;

        todaySessions.forEach((s) => {
          const skey = s.id || `${s.projectName}_${s.startTime || s.createdAt?.toMillis()}_${s.duration}`;
          if (!sessionKeysProcessed.has(skey)) {
            sessionKeysProcessed.add(skey);
            totalFocusMinutes += (s.duration || 0) / 60000;
          }
        });

        console.log(`[FocusFlow Sync] Total Combined Minutes:`, totalFocusMinutes.toFixed(2));

        if (totalFocusMinutes > 0) {
          const recordId = `${user.uid}_${todayDateStr}`;
          const currentTasksList = tasksRef.current;
          const totalTasksCount = currentTasksList.length;
          const completedTasksCount = currentTasksList.filter(t => t.isCompleted).length;
          const percentage = totalTasksCount === 0 ? 0 : Math.round((completedTasksCount / totalTasksCount) * 100);

          const record: DayRecord = {
            id: recordId,
            userId: user.uid,
            date: todayDateStr,
            totalTasks: totalTasksCount,
            completedTasks: completedTasksCount,
            completionPercentage: percentage,
            rating: calculateDayRating(percentage),
            tasks: currentTasksList,
            createdAt: Date.now(),
            totalFocusTime: totalFocusMinutes,
          };
          saveDayRecord(record).catch(() => {});
        }
      },
      (error) => console.error("FocusFlow Sync Error:", error),
    );
    return () => unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trackerStore.isLinked, trackerStore.trackerUser, user]);

  // 2. FocusFlow Auto-completion Logic (Reacts to durationMap + tasks + targets)
  const targets = useTargetStore(s => s.targets);
  const toggleDayCompletion = useTargetStore(s => s.toggleDayCompletion);

  useEffect(() => {
    if (Object.keys(durationMap).length === 0) return;

    // A. Tasks & Habits Auto-complete
    tasks.forEach((task) => {
      if (task.isCompleted || !task.linkedTrackItIds?.length) return;

      let maxDuration = 0;
      task.linkedTrackItIds.forEach((id) => {
        if (durationMap[id] > maxDuration) maxDuration = durationMap[id];
      });

      const targetMinutes = task.targetTime || 0;
      if (maxDuration > 0 && (targetMinutes === 0 || maxDuration >= targetMinutes)) {
        console.log(`[FocusFlow Sync] ✅ Auto-completing Task: "${task.title}"`);
        // One-way set to completed
        toggleTaskCompletion(task.id);
        updateTask(user!.uid, task.id, {
          isCompleted: true,
          completedAt: Date.now(),
        }).catch(console.error);
      }
    });

    // B. Learning Targets Auto-complete
    targets.forEach((target) => {
      if (target.status !== 'active' || !target.linkedTrackItIds?.length) return;

      const [year, month, day] = target.startDate.split('-').map(Number);
      const start = new Date(year, month - 1, day);
      start.setHours(0, 0, 0, 0);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const diffDays = Math.floor((today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
      const todayIndex = diffDays;

      if (todayIndex < 0 || todayIndex >= target.totalDays) return;
      
      const todayStep = target.plan[todayIndex];
      if (!todayStep || todayStep.isCompleted) return;

      let hasFocusToday = false;
      target.linkedTrackItIds.forEach(id => {
        if (durationMap[id] > 0) hasFocusToday = true;
      });

      if (hasFocusToday) {
        console.log(`[FocusFlow Sync] 🎯 Auto-completing Mission Directive: "${todayStep.title}" for target "${target.title}"`);
        toggleDayCompletion(target.id, todayStep);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [durationMap, tasks, targets, user]);

  const handleDeleteTask = async (task: Task) => {
    if (!user) return;
    setDeletingTaskId(task.id);
    deleteTask(task.id);

    showToast({
      message: `Deleted "${task.title}"`,
      actionLabel: "Undo",
      duration: 6000,
      onAction: () => {
        addTask(task);
        dbAddTask(task).catch((err) => {
          console.error("Failed to restore task:", err);
          deleteTask(task.id);
        });
      },
    });

    try {
      await dbDeleteTask(user.uid, task.id);
    } catch (error) {
      console.error("Failed to delete task:", error);
      addTask(task);
    } finally {
      setDeletingTaskId(null);
    }
  };


  return (
    <div className="min-h-screen bg-bg text-ink">
      <TopAppBar variant="brand" streak={displayStreak} />

      <main className="mx-auto w-full max-w-[1180px] px-4 pt-20 sm:px-6 md:pt-24 lg:px-8 overflow-x-hidden">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 lg:gap-6 items-start">
          {/* Left Column: Greeting, Quick Add, Tasks List */}
          <div className="min-w-0 md:col-span-7 lg:col-span-8 space-y-5 order-1">
            <section className="relative">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h1 className="mb-1 font-headline text-2xl sm:text-[28px] font-bold tracking-tight text-ink">
                    {greeting}, {firstName}
                  </h1>
                  <p className="text-[14px] font-medium text-ink-3">
                    {todayDisplay}
                  </p>
                </div>
              </div>

              {/* Daily Focus Intention */}
              <div className="mt-5 db-card p-4 transition-colors focus-within:border-accent">
                <div className="flex items-center gap-1.5 mb-1 text-[12px] font-semibold text-ink-3">
                  <span className="material-symbols-outlined text-[15px] text-accent">
                    target
                  </span>
                  Daily intention
                </div>
                <textarea
                  ref={focusTextareaRef}
                  rows={1}
                  value={localFocus}
                  onChange={handleFocusChange}
                  onFocus={() => setIsEditingFocus(true)}
                  onBlur={() => {
                    setIsEditingFocus(false);
                    if (user) {
                      if (focusSaveTimerRef.current) {
                        clearTimeout(focusSaveTimerRef.current);
                        focusSaveTimerRef.current = null;
                      }
                      saveDailyIntention(user.uid, todayDateStr, localFocus).catch(
                        () => {},
                      );
                    }
                  }}
                  placeholder="Set your focus for today…"
                  className="w-full resize-none overflow-hidden bg-transparent border-none p-0 font-headline text-[16px] sm:text-lg font-semibold leading-snug text-ink placeholder:text-ink-3 focus:outline-none focus:ring-0 break-words"
                />
              </div>

              {/* Daily Quote */}
              <div className="mt-4 rounded-xl border border-line border-l-2 border-l-accent bg-surface-1 px-4 py-3.5">
                <p
                  className="text-[14px] italic text-ink-2 leading-relaxed"
                  style={{ fontFamily: "var(--font-editorial), Georgia, serif" }}
                >
                  &ldquo;{quote}&rdquo;
                </p>
              </div>
            </section>

            {/* Mobile Day Arc & Quick Stats */}
            <div className="block md:hidden space-y-3">
              <div className="db-card p-5 flex flex-col items-center">
                <DayArc
                  completed={completedTasks}
                  total={totalTasks}
                  percentage={completionPercentage}
                  rating={rating}
                  editableSchedule
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="db-card flex items-center gap-3 p-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-warning/12 text-warning shrink-0">
                    <span
                      className="material-symbols-outlined text-[20px]"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      local_fire_department
                    </span>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-headline text-xl font-bold text-ink tabular-nums">
                      {displayStreak}
                    </span>
                    <span className="text-[12px] font-medium text-ink-3">
                      Streak
                    </span>
                  </div>
                </div>
                <div className="db-card flex items-center gap-3 p-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-success/12 text-success shrink-0">
                    <span
                      className="material-symbols-outlined text-[20px]"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      star
                    </span>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-headline text-xl font-bold text-ink tabular-nums">
                      {displayPerfectDays}
                    </span>
                    <span className="text-[12px] font-medium text-ink-3">
                      Perfect
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Tasks */}
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-headline text-lg font-bold text-ink tabular-nums">
                  Tasks{" "}
                  {totalTasks > 0 && (
                    <span className="text-[14px] font-medium text-ink-3">
                      ({totalTasks - completedTasks} left)
                    </span>
                  )}
                </h2>
                <button
                  onClick={() => {
                    setEditingTask(null);
                    setIsModalOpen(true);
                  }}
                  className="btn-primary !min-h-[40px] !px-4"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    add
                  </span>
                  <span>Add task</span>
                </button>
              </div>

              {/* Inline Quick Add */}
              <form onSubmit={handleQuickAdd} className="relative">
                <input
                  type="text"
                  value={quickAddTitle}
                  onChange={(e) => setQuickAddTitle(e.target.value)}
                  placeholder="Quick add a task and press Enter…"
                  className="db-input !pr-20"
                />
                {quickAddTitle.trim() && (
                  <button
                    type="submit"
                    className="btn-primary !min-h-[34px] !px-3 text-[13px] absolute right-2 top-1/2 -translate-y-1/2"
                  >
                    Add
                  </button>
                )}
              </form>

              <div className="space-y-2">
                {tasks.length === 0 ? (
                  <div className="db-card flex flex-col items-center justify-center py-10 px-6 text-center">
                    <span className="material-symbols-outlined text-3xl text-ink-3 mb-2">
                      fact_check
                    </span>
                    <p className="text-[14px] font-medium text-ink-2">
                      No tasks yet. Add the one thing that would make today count.
                    </p>
                    <p className="text-xs text-[#464555] mt-1">
                      Add tasks above to start planning.
                    </p>
                  </div>
                ) : (
                  <Reorder.Group
                    axis="y"
                    values={tasks}
                    onReorder={reorderTasks}
                    className="space-y-1.5"
                  >
                    {tasks.map((task, idx) => (
                      <Reorder.Item
                        key={task.id}
                        value={task}
                        className={cn(
                          "group w-full min-w-0 flex items-center gap-2.5 rounded-xl border border-line bg-card px-3 py-2 text-left transition-colors hover:bg-surface-2 hover:border-lavender/30",
                          task.isCompleted ? "opacity-45" : ""
                        )}
                        whileDrag={{
                          scale: 1.01,
                          boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
                          zIndex: 10,
                        }}
                        onDragStart={() => handleDragStart(task.id)}
                        onDragEnd={handleDragEnd}
                        drag={
                          typeof window !== "undefined" && window.innerWidth <= 640
                            ? dragEnabledTaskId === task.id
                            : true
                        }
                      >
                        <div
                          className={`touch-none flex items-center opacity-40 active:opacity-100 sm:opacity-30 sm:group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing text-ink-3 shrink-0 ${dragEnabledTaskId === task.id ? "opacity-100 text-lavender" : ""}`}
                          onPointerDown={() => handleDragHoldStart(task.id)}
                          onPointerUp={handleDragHoldEnd}
                          onPointerLeave={handleDragHoldEnd}
                        >
                          <span className="material-symbols-outlined text-[18px]">
                            drag_indicator
                          </span>
                        </div>

                        <span className="hidden sm:inline-block w-4 text-center text-[11px] font-semibold text-ink-3 tabular-nums shrink-0">
                          {idx + 1}
                        </span>

                        <button
                          onClick={() => handleToggleTask(task)}
                          className={cn(
                            "flex h-5 w-5 items-center justify-center rounded-full border shrink-0 transition-colors",
                            task.isCompleted
                              ? "border-indigo bg-indigo/20 text-lavender"
                              : "border-line-strong bg-transparent hover:border-lavender text-transparent"
                          )}
                          aria-label={task.isCompleted ? "Mark incomplete" : "Mark complete"}
                        >
                          {task.isCompleted && (
                            <span className="material-symbols-outlined text-[13px] font-bold">
                              done
                            </span>
                          )}
                        </button>

                        <div
                          className="grow min-w-0 flex items-center justify-between gap-2 cursor-pointer"
                          onClick={() => handleToggleTask(task)}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            {priorityMode === "advanced" && (
                              <span
                                className={cn(
                                  "w-2 h-2 rounded-full shrink-0",
                                  task.priority === "critical" ? "bg-red-500" :
                                  task.priority === "high" ? "bg-orange-500" :
                                  task.priority === "low" ? "bg-blue-500" :
                                  "bg-yellow-500"
                                )}
                                title={`${task.priority || "medium"} priority`}
                              />
                            )}
                            <p
                              className={`font-medium text-[14px] truncate ${task.isCompleted ? "text-ink-3 line-through" : "text-ink"}`}
                            >
                              {task.title}
                            </p>
                          </div>

                          <div className="hidden sm:flex items-center gap-1 shrink-0">
                            {task.isHabit && (
                              <span className="rounded-md border border-indigo/30 bg-indigo/10 px-1.5 py-0.5 text-[10px] font-semibold text-lavender shrink-0">
                                Habit
                              </span>
                            )}
                            <span className={cn(
                              "rounded-md border px-1.5 py-0.5 text-[10px] font-semibold capitalize shrink-0",
                              getCategoryBadgeStyles(task.category)
                            )}>
                              {task.category}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-0.5 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingTask(task);
                              setIsModalOpen(true);
                            }}
                            className="p-1.5 rounded-lg text-ink-3 hover:text-lavender hover:bg-indigo/10 active:scale-95 transition-colors"
                            aria-label={`Edit task: ${task.title}`}
                          >
                            <span className="material-symbols-outlined text-[16px]">
                              edit
                            </span>
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteTask(task);
                            }}
                            disabled={deletingTaskId === task.id}
                            className="p-1.5 rounded-lg text-ink-3 hover:text-danger hover:bg-danger/10 active:scale-95 transition-colors"
                            aria-label={`Delete task: ${task.title}`}
                          >
                            <span className="material-symbols-outlined text-[16px]">
                              {deletingTaskId === task.id ? "hourglass_empty" : "delete"}
                            </span>
                          </button>
                        </div>
                      </Reorder.Item>
                    ))}
                  </Reorder.Group>
                )}
              </div>
            </section>
          </div>

          {/* Right Column: Sticky Day Arc & Stats (Desktop) */}
          <div className="hidden min-w-0 md:flex md:col-span-5 lg:col-span-4 md:sticky md:top-24 flex-col gap-4 self-start order-2">
            {/* Day Arc Card */}
            <div className="db-card p-6 flex flex-col items-center">
              <DayArc
                completed={completedTasks}
                total={totalTasks}
                percentage={completionPercentage}
                rating={rating}
                editableSchedule
              />
            </div>

            {/* Streak */}
            <div className="db-card flex items-center gap-4 p-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-warning/12 text-warning shrink-0">
                <span
                  className="material-symbols-outlined text-[22px]"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  local_fire_department
                </span>
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-headline text-2xl font-bold text-ink tabular-nums leading-none">
                  {displayStreak}
                </span>
                <span className="mt-1 text-[13px] font-medium text-ink-3">
                  Day streak
                </span>
              </div>
            </div>

            {/* Perfect Days */}
            <div className="db-card flex items-center gap-4 p-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-success/12 text-success shrink-0">
                <span
                  className="material-symbols-outlined text-[22px]"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  star
                </span>
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-headline text-2xl font-bold text-ink tabular-nums leading-none">
                  {displayPerfectDays}
                </span>
                <span className="mt-1 text-[13px] font-medium text-ink-3">
                  Perfect days
                </span>
              </div>
            </div>

            {/* Reflect nudge */}
            <Link
              href="/journal"
              className="db-card-interactive flex items-center gap-3 p-4"
            >
              <span className="material-symbols-outlined text-[20px] text-accent">
                menu_book
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-semibold text-ink">
                  Reflect on today
                </p>
                <p className="text-[12px] text-ink-3">Open your journal</p>
              </div>
              <span className="material-symbols-outlined text-[18px] text-ink-3">
                chevron_right
              </span>
            </Link>
          </div>
        </div>
      </main>

      <AddTaskModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleSubmitTask}
        initialData={editingTask}
      />
      <BottomNav />
      <AchievementCelebration />
    </div>
  );
}
