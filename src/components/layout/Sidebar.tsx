"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "../../lib/utils";
import { signOut } from "../../lib/auth";
import { useAuthStore } from "@/stores/useAuthStore";
import { OptimizedImage } from "@/components/ui/OptimizedImage";

const NAV_ITEMS = [
  { href: "/today", label: "Focus", icon: "home" },
  { href: "/history", label: "Journey", icon: "explore" },
  { href: "/analytics", label: "Stats", icon: "bar_chart" },
  { href: "/habits", label: "Habits", icon: "event_repeat" },
  { href: "/targets", label: "Targets", icon: "flag" },
  { href: "/journal", label: "Journal", icon: "menu_book" },
  { href: "/settings", label: "Profile", icon: "person" },
];

export function Sidebar() {
  const pathname = usePathname();
  const profile = useAuthStore((s) => s.profile);
  const user = useAuthStore((s) => s.user);

  return (
    <aside
      aria-label="Primary navigation"
      className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col overflow-y-auto border-r border-line bg-bg px-5 py-8 md:flex"
    >
      {/* Brand */}
      <Link href="/today" className="mb-10 flex items-center gap-3 px-2">
        <OptimizedImage
          src="/logo.svg"
          alt="SIRA Logo"
          className="h-9 w-9 object-contain drop-shadow-[0_0_15px_rgba(255,255,255,0.18)]"
          priority
        />
        <span className="font-headline text-base font-extrabold tracking-tight text-ink">
          SIRA
        </span>
      </Link>

      {/* Profile Summary */}
      <div className="mb-8 flex items-center gap-3 px-2">
        <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full border border-line bg-surface-2">
          <OptimizedImage
            src={profile?.photoURL || "/avatars/avatar1.webp"}
            alt="User"
            className="h-full w-full"
          />
        </div>
        <div className="min-w-0">
          <p className="truncate font-headline text-[13px] font-bold text-ink">
            {profile?.displayName || user?.displayName || "Sira Architect"}
          </p>
          <p className="truncate text-[12px] text-ink-3">
            {profile?.email || user?.email || "architect"}
          </p>
        </div>
      </div>

      {/* Nav Links — white active pill */}
      <nav className="flex flex-1 flex-col gap-1.5">
        {NAV_ITEMS.map((item) => {
          const isActive =
            pathname === item.href || pathname === item.href + "/";
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex items-center gap-3.5 rounded-full px-4 py-3 text-[14px] transition-all duration-150 active:scale-[0.98]",
                isActive
                  ? "bg-[var(--cta-bg)] font-bold text-[var(--cta-fg)] shadow-[var(--cta-glow)]"
                  : "font-medium text-ink-3 hover:bg-surface-2 hover:text-ink",
              )}
            >
              <span
                className="material-symbols-outlined text-[20px]"
                style={{
                  fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0",
                }}
              >
                {item.icon}
              </span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Sign Out */}
      <div className="mt-6 pt-5 border-t border-line">
        <button
          onClick={async () => {
            try {
              await signOut();
            } catch (error) {
              console.error("Sign out failed:", error);
            }
          }}
          className="flex w-full items-center gap-3.5 rounded-full px-4 py-3 text-[14px] font-medium text-ink-3 transition-colors hover:bg-danger/10 hover:text-danger"
        >
          <span className="material-symbols-outlined text-[20px]">logout</span>
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
