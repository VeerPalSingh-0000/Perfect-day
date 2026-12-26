"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "../../lib/utils";

const navItems = [
  { id: "home", label: "Home", icon: "home", href: "/today" },
  { id: "history", label: "History", icon: "history", href: "/history" },
  { id: "journal", label: "Journal", icon: "menu_book", href: "/journal" },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-3 bottom-[calc(10px+env(safe-area-inset-bottom))] z-50 mx-auto max-w-[400px] rounded-[26px] border border-line bg-card p-1.5 backdrop-blur-2xl shadow-[0_12px_40px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.06)] md:hidden"
    >
      <div className="grid grid-cols-3 items-center gap-1">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href || pathname === item.href + "/";
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex min-h-[52px] flex-col items-center justify-center rounded-[20px] py-1.5 transition-all duration-150 active:scale-95",
                isActive
                  ? "bg-white/12 text-white shadow-[0_0_20px_rgba(196,192,255,0.22)]"
                  : "text-ink-3 hover:text-ink",
              )}
            >
              <span
                className={cn(
                  "material-symbols-outlined text-[22px]",
                  isActive && "drop-shadow-[0_0_8px_rgba(196,192,255,0.8)]",
                )}
                style={{
                  fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0",
                }}
              >
                {item.icon}
              </span>
              <span
                className={cn(
                  "mt-0.5 text-[12px] leading-none",
                  isActive ? "font-bold text-white" : "font-medium",
                )}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
