"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { OptimizedImage } from "@/components/ui/OptimizedImage";
import { useAuthStore } from "@/stores/useAuthStore";
import { signOut } from "@/lib/auth";
import { cn } from "@/lib/utils";

interface TopAppBarProps {
  variant?: "brand" | "title";
  title?: string;
  showSearch?: boolean;
  streak?: number;
}

const WORKSPACE_ITEMS = [
  {
    href: "/analytics",
    label: "Stats",
    description: "Insights & trends",
    icon: "bar_chart",
  },
  {
    href: "/habits",
    label: "Habits",
    description: "Daily consistency",
    icon: "event_repeat",
  },
  {
    href: "/targets",
    label: "Targets",
    description: "Long-term goals",
    icon: "flag",
  },
  {
    href: "/settings",
    label: "Profile",
    description: "Account & preferences",
    icon: "person",
  },
];

const QUICK_ITEMS = [
  { href: "/today", label: "Home", icon: "home" },
  { href: "/history", label: "History", icon: "history" },
  { href: "/journal", label: "Journal", icon: "menu_book" },
];

export function TopAppBar({
  variant = "brand",
  title,
  showSearch = false,
  streak,
}: TopAppBarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const profile = useAuthStore((s) => s.profile);
  const user = useAuthStore((s) => s.user);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const isRouteActive = (href: string) =>
    pathname === href || pathname === href + "/";

  return (
    <>
      <header className="fixed top-0 right-0 left-0 z-40 flex h-14 items-center justify-between border-b border-line bg-bg/80 px-4 backdrop-blur-xl md:left-64 md:h-16 md:px-6 lg:px-10">
        <div className="flex min-w-0 items-center gap-2.5">
          {variant === "title" ? (
            <>
              <button
                onClick={() => router.back()}
                className="-ml-1.5 inline-flex h-10 w-10 items-center justify-center rounded-full text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink"
                aria-label="Go back"
              >
                <span className="material-symbols-outlined text-[20px]">
                  arrow_back
                </span>
              </button>
              <h1 className="truncate font-headline text-[16px] font-bold tracking-tight text-ink">
                {title}
              </h1>
            </>
          ) : (
            <Link
              href="/today"
              className="flex items-center gap-2 md:hidden"
              aria-label="Go to Home"
            >
              <OptimizedImage
                src="/logo.svg"
                alt="SIRA Logo"
                className="h-7 w-7 object-contain drop-shadow-[0_0_12px_rgba(255,255,255,0.2)]"
                priority
              />
              <span className="font-headline text-sm font-extrabold tracking-tight text-ink">
                SIRA
              </span>
            </Link>
          )}
        </div>

        <div className="flex items-center gap-2">
          {typeof streak === "number" && streak > 0 && (
            <span
              className="inline-flex items-center gap-1 rounded-full border border-warning/30 bg-warning/10 px-2.5 py-1 text-[12px] font-semibold text-warning tabular-nums"
              aria-label={`${streak} day streak`}
            >
              <span
                className="material-symbols-outlined text-[15px]"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                local_fire_department
              </span>
              {streak}
            </span>
          )}

          {showSearch && (
            <button
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink"
              aria-label="Search"
            >
              <span className="material-symbols-outlined text-[20px]">
                search
              </span>
            </button>
          )}

          {/* 44px Mobile Hamburger Button */}
          <button
            onClick={() => setMenuOpen(true)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface-2/80 text-ink transition-all active:scale-95 md:hidden"
            aria-label="Open menu"
            aria-expanded={menuOpen}
          >
            <span className="material-symbols-outlined text-[22px]">menu</span>
          </button>
        </div>
      </header>

      {/* Slide-Over Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <div className="fixed inset-0 z-[100] md:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMenuOpen(false)}
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            />

            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Navigation menu"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 380, damping: 34 }}
              className="absolute right-0 top-0 bottom-0 flex w-[min(84vw,330px)] flex-col overflow-y-auto border-l border-line bg-bg/95 px-5 py-6 backdrop-blur-2xl shadow-[-20px_0_60px_rgba(0,0,0,0.75)]"
            >
              {/* Subtle Indigo Glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full opacity-40 blur-3xl"
                style={{
                  background:
                    "radial-gradient(circle, rgba(79,68,226,0.55) 0%, transparent 70%)",
                }}
              />

              {/* Brand & Close */}
              <div className="relative mb-6 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <OptimizedImage
                    src="/logo.svg"
                    alt="SIRA Logo"
                    className="h-7 w-7 object-contain"
                  />
                  <span className="font-headline text-sm font-extrabold tracking-tight text-ink">
                    SIRA
                  </span>
                </div>
                <button
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface-2 text-ink transition-transform active:scale-95"
                  aria-label="Close menu"
                >
                  <span className="material-symbols-outlined text-[20px]">
                    close
                  </span>
                </button>
              </div>

              {/* Profile Card */}
              <div className="glass-card relative mb-6 flex items-center gap-3 p-3.5">
                <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full border border-line bg-surface-2">
                  <OptimizedImage
                    src={profile?.photoURL || "/avatars/avatar1.webp"}
                    alt="User avatar"
                    className="h-full w-full"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-headline text-[14px] font-bold text-ink">
                    {profile?.displayName || user?.displayName || "Sira Architect"}
                  </p>
                  <p className="truncate text-[12px] text-ink-3">
                    {profile?.email || user?.email || "architect"}
                  </p>
                </div>
              </div>

              {/* Workspace */}
              <div className="flex-1 space-y-6">
                <div>
                  <p className="mb-2.5 px-2 text-[12px] font-semibold text-ink-3">
                    Workspace
                  </p>
                  <div className="space-y-2">
                    {WORKSPACE_ITEMS.map((item) => {
                      const active = isRouteActive(item.href);
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setMenuOpen(false)}
                          className={cn(
                            "flex items-center gap-3.5 rounded-[18px] border px-3.5 py-3.5 transition-all active:scale-[0.98]",
                            active
                              ? "border-transparent bg-[var(--cta-bg)] text-[var(--cta-fg)] shadow-[var(--cta-glow)]"
                              : "border-line bg-card text-ink hover:bg-surface-2",
                          )}
                        >
                          <span
                            className={cn(
                              "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                              active
                                ? "bg-black/10 text-current"
                                : "bg-indigo/15 text-lavender",
                            )}
                          >
                            <span
                              className="material-symbols-outlined text-[20px]"
                              style={{
                                fontVariationSettings: active
                                  ? "'FILL' 1"
                                  : "'FILL' 0",
                              }}
                            >
                              {item.icon}
                            </span>
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="font-headline text-[15px] font-bold leading-tight">
                              {item.label}
                            </p>
                            <p
                              className={cn(
                                "mt-0.5 truncate text-[12px]",
                                active ? "opacity-70" : "text-ink-3",
                              )}
                            >
                              {item.description}
                            </p>
                          </div>
                          <span
                            className={cn(
                              "material-symbols-outlined text-[18px]",
                              active ? "opacity-70" : "text-ink-3",
                            )}
                          >
                            chevron_right
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                </div>

                {/* Quick Access */}
                <div>
                  <p className="mb-2.5 px-2 text-[12px] font-semibold text-ink-3">
                    Quick Access
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {QUICK_ITEMS.map((item) => {
                      const active = isRouteActive(item.href);
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setMenuOpen(false)}
                          className={cn(
                            "flex flex-col items-center justify-center rounded-2xl border py-3 px-2 text-[12px] font-semibold transition-all active:scale-95",
                            active
                              ? "border-lavender/45 bg-indigo/15 text-ink"
                              : "border-line bg-card text-ink-3 hover:text-ink",
                          )}
                        >
                          <span
                            className="material-symbols-outlined text-[20px]"
                            style={{
                              fontVariationSettings: active
                                ? "'FILL' 1"
                                : "'FILL' 0",
                            }}
                          >
                            {item.icon}
                          </span>
                          <span className="mt-1">{item.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Sign Out */}
              <div className="mt-6 border-t border-line pt-4">
                <button
                  onClick={async () => {
                    setMenuOpen(false);
                    try {
                      await signOut();
                    } catch (error) {
                      console.error("Sign out failed:", error);
                    }
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-line bg-surface-2 px-4 py-3 text-[14px] font-semibold text-danger transition-all hover:bg-danger/10 active:scale-[0.98]"
                >
                  <span className="material-symbols-outlined text-[19px]">
                    logout
                  </span>
                  <span>Sign Out</span>
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
