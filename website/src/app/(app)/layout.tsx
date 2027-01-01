// src/app/(app)/layout.tsx
"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Capacitor } from "@capacitor/core";
import { App } from "@capacitor/app";
import { useAuthStore } from "@/stores/useAuthStore";
import { useDataStore } from "@/stores/useDataStore";
import { useTrackerStore } from "@/stores/useTrackerStore";
import { useTargetStore } from "@/stores/useTargetStore";
import { useJournalStore } from "@/stores/useJournalStore";
import { useSettingsStore } from "@/stores/useSettingsStore";
import { Sidebar } from "@/components/layout/Sidebar";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { ToastHost } from "@/components/ui/Toast";

// Helper to get today as YYYY-MM-DD
function getTodayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const isLoading = useAuthStore((s) => s.isLoading);
  const isInitialized = useAuthStore((s) => s.isInitialized);
  const fetchAll = useDataStore((s) => s.fetchAll);
  const startTrackerSync = useDataStore((s) => s.startTrackerSync);
  const isDataLoaded = useDataStore((s) => s.isDataLoaded);
  const initTargetSync = useTargetStore((s) => s.initSync);
  const initJournalSync = useJournalStore((s) => s.initSync);
  const initSettingsSync = useSettingsStore((s) => s.initSync);

  const trackerUser = useTrackerStore((s) => s.trackerUser);
  const isTrackerLinked = useTrackerStore((s) => s.isLinked);
  const initTrackerAuth = useTrackerStore((s) => s.initTrackerAuth);

  // Ensure client-only render
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  useEffect(() => {
    initTrackerAuth();
  }, [initTrackerAuth]);

  // Redirect to login only once we know auth state
  useEffect(() => {
    if (isInitialized && !isLoading && !user) {
      router.replace("/login");
    }
  }, [user, isLoading, isInitialized, router]);

  // Fetch ALL data once when user is available
  useEffect(() => {
    if (user && !isDataLoaded) {
      fetchAll(user.uid, getTodayStr(), user.email);
      initTargetSync(user.uid);
      initJournalSync(user.uid);
      initSettingsSync(user.uid);
    }
  }, [user, isDataLoaded, fetchAll, initTargetSync, initJournalSync, initSettingsSync]);

  // Start Tracker Sync when linked
  useEffect(() => {
    if (user && isTrackerLinked && trackerUser) {
      startTrackerSync(user.uid, trackerUser.uid);
    }
  }, [user, isTrackerLinked, trackerUser, startTrackerSync]);

  // Refresh data when app returns to foreground or tab becomes visible.
  useEffect(() => {
    if (!user) return;

    const reloadData = () => {
      fetchAll(user.uid, getTodayStr(), user.email, true);
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        reloadData();
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);

    let removeAppStateListener: (() => void) | undefined;
    if (Capacitor.isNativePlatform()) {
      App.addListener(
        "appStateChange",
        ({ isActive }: { isActive: boolean }) => {
          if (isActive) reloadData();
        },
      ).then((listener: { remove: () => void }) => {
        removeAppStateListener = () => listener.remove();
      });
    }

    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      removeAppStateListener?.();
    };
  }, [user, fetchAll]);

  // Don't render until mounted to avoid hydration mismatch
  if (!mounted || !isInitialized || isLoading || !user || !isDataLoaded) {
    return <LoadingSkeleton />;
  }

  return (
    <div className="min-h-dvh w-full bg-bg text-ink md:pl-64">
      <div className="lv-ambient" aria-hidden="true" />
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <Sidebar />
      <div
        id="main-content"
        className="relative z-10 w-full min-w-0 pb-[calc(96px+env(safe-area-inset-bottom))] md:pb-10"
      >
        <div className="animate-fade-in">{children}</div>
      </div>
      <ToastHost />
    </div>
  );
}
