"use client";

import React, { useEffect } from "react";
import { create } from "zustand";
import { AnimatePresence, motion } from "framer-motion";

interface ToastItem {
  id: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  duration?: number;
}

interface ToastState {
  toast: ToastItem | null;
  show: (item: Omit<ToastItem, "id">) => void;
  dismiss: () => void;
}

export const useToastStore = create<ToastState>((set) => ({
  toast: null,
  show: (item) =>
    set({
      toast: {
        ...item,
        id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      },
    }),
  dismiss: () => set({ toast: null }),
}));

export function ToastHost() {
  const toast = useToastStore((s) => s.toast);
  const dismiss = useToastStore((s) => s.dismiss);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(dismiss, toast.duration ?? 6000);
    return () => clearTimeout(timer);
  }, [toast, dismiss]);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-[calc(76px+env(safe-area-inset-bottom))] md:bottom-6 z-[120] flex justify-center px-4"
    >
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="pointer-events-auto flex items-center gap-3 rounded-xl border border-line bg-surface-3 px-4 py-3 text-sm text-ink shadow-[0_24px_64px_rgba(0,0,0,0.5)]"
          >
            <span>{toast.message}</span>
            {toast.actionLabel && toast.onAction && (
              <button
                onClick={() => {
                  toast.onAction?.();
                  dismiss();
                }}
                className="rounded-lg px-2.5 py-1 text-sm font-bold text-accent hover:bg-surface-2 transition-colors"
              >
                {toast.actionLabel}
              </button>
            )}
            <button
              onClick={dismiss}
              aria-label="Dismiss notification"
              className="text-ink-3 hover:text-ink transition-colors p-0.5"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
