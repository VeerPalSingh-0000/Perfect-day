"use client";

import React, { useId, useState } from "react";
import { DayRating } from "@/types";
import { cn } from "@/lib/utils";
import { useSettingsStore } from "@/stores/useSettingsStore";

interface DayArcProps {
  completed: number;
  total: number;
  percentage?: number;
  rating?: DayRating;
  size?: "lg" | "sm";
  showSunMarker?: boolean;
  empty?: boolean;
  wakeHour?: number;
  sleepHour?: number;
  editableSchedule?: boolean;
  className?: string;
}

export function formatHourLabel(hour: number): string {
  const h = ((hour % 24) + 24) % 24;
  if (h === 0) return "12 AM";
  if (h === 12) return "12 PM";
  return h > 12 ? `${h - 12} PM` : `${h} AM`;
}

const HOURS = Array.from({ length: 24 }, (_, i) => i);

const PRESETS = [
  { label: "Early", wake: 5, sleep: 22 },
  { label: "Standard", wake: 6, sleep: 23 },
  { label: "Night Owl", wake: 9, sleep: 3 },
];

function getRatingLabel(rating?: DayRating): string {
  switch (rating) {
    case "perfect":
      return "Perfect";
    case "great":
      return "Great";
    case "good":
      return "Good";
    case "okay":
      return "Okay";
    case "rough":
      return "Started";
    default:
      return "Not started";
  }
}

export function DayArc({
  completed,
  total,
  percentage: percentageProp,
  rating,
  size = "lg",
  showSunMarker = true,
  empty = false,
  wakeHour: wakeProp,
  sleepHour: sleepProp,
  editableSchedule = false,
  className,
}: DayArcProps) {
  const gradId = useId();
  const [editing, setEditing] = useState(false);

  const storeWake = useSettingsStore((s) => s.wakeHour);
  const storeSleep = useSettingsStore((s) => s.sleepHour);
  const setDaySchedule = useSettingsStore((s) => s.setDaySchedule);

  const wakeHour = wakeProp ?? storeWake ?? 6;
  const sleepHour = sleepProp ?? storeSleep ?? 23;

  const percentage =
    empty || total <= 0
      ? 0
      : Math.min(
          100,
          Math.max(
            0,
            typeof percentageProp === "number"
              ? Math.round(percentageProp)
              : Math.round((completed / total) * 100),
          ),
        );
  const isPerfect = !empty && total > 0 && percentage >= 100;

  // Semicircle geometry (top arc from left to right)
  const r = size === "lg" ? 96 : 14;
  const stroke = size === "lg" ? 13 : 3.5;
  const vbW = size === "lg" ? 236 : 36;
  const vbH = size === "lg" ? 136 : 22;
  const cx = vbW / 2;
  const cy = size === "lg" ? 116 : 18;

  const arcLength = Math.PI * r;
  const dashOffset = arcLength * (1 - percentage / 100);
  const pathD = `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`;

  // Overnight-aware sun marker progress (supports Night Owl ranges like 6 AM -> 3 AM)
  const now = new Date();
  const hourFloat = now.getHours() + now.getMinutes() / 60;
  const totalSpan = ((sleepHour - wakeHour + 24) % 24) || 24;
  const elapsed = (hourFloat - wakeHour + 24) % 24;
  const dayProgress =
    elapsed <= totalSpan
      ? Math.max(0, Math.min(1, elapsed / totalSpan))
      : elapsed - totalSpan < (24 - totalSpan) / 2
        ? 1
        : 0;

  const angle = Math.PI * (1 - dayProgress);
  const sunX = cx + r * Math.cos(angle);
  const sunY = cy - r * Math.sin(angle);
  const timeTooltip = now.toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });

  const label = empty
    ? "Empty day arc"
    : `${completed} of ${total} tasks done, ${percentage} percent, ${getRatingLabel(rating)}`;

  if (size === "sm") {
    const smStrokeColor = isPerfect
      ? "var(--warning)"
      : percentage >= 80
        ? "var(--success)"
        : percentage >= 50
          ? "var(--accent)"
          : percentage >= 20
            ? "var(--info)"
            : percentage > 0
              ? "var(--text-3)"
              : "var(--border-strong)";

    return (
      <svg
        width={vbW}
        height={vbH}
        viewBox={`0 0 ${vbW} ${vbH}`}
        role="img"
        aria-label={label}
        className={cn("shrink-0 overflow-visible", className)}
      >
        <path
          d={pathD}
          fill="none"
          stroke="var(--border)"
          strokeWidth={stroke}
          strokeLinecap="round"
        />
        {!empty && percentage > 0 && (
          <path
            d={pathD}
            fill="none"
            stroke={smStrokeColor}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={arcLength}
            strokeDashoffset={dashOffset}
            style={{ transition: "stroke-dashoffset 700ms cubic-bezier(.2,.8,.2,1)" }}
          />
        )}
      </svg>
    );
  }

  return (
    <div className={cn("flex w-full flex-col items-center", className)}>
      <div className="relative w-full max-w-[260px]">
        <svg
          viewBox={`0 0 ${vbW} ${vbH}`}
          role="img"
          aria-label={label}
          className={cn(
            "w-full h-auto overflow-visible",
            isPerfect && "animate-arc-perfect",
          )}
        >
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#5B4FE9" />
              <stop offset="55%" stopColor="#A9A2FF" />
              <stop offset="100%" stopColor="#5EEAD4" />
            </linearGradient>
          </defs>

          {/* Track */}
          <path
            d={pathD}
            fill="none"
            stroke="var(--border)"
            strokeWidth={stroke}
            strokeLinecap="round"
          />

          {/* Progress Arc */}
          {!empty && percentage > 0 && (
            <path
              d={pathD}
              fill="none"
              stroke={isPerfect ? "var(--warning)" : `url(#${gradId})`}
              strokeWidth={stroke}
              strokeLinecap="round"
              strokeDasharray={arcLength}
              strokeDashoffset={dashOffset}
              style={{
                transition: "stroke-dashoffset 700ms cubic-bezier(.2,.8,.2,1)",
                filter: isPerfect
                  ? undefined
                  : "drop-shadow(0 0 10px rgba(169, 162, 255, 0.25))",
              }}
            />
          )}

          {/* Current-time sun marker */}
          {showSunMarker && !empty && (
            <g>
              <title>{`Current time: ${timeTooltip}`}</title>
              <circle
                cx={sunX}
                cy={sunY}
                r={7}
                fill="var(--bg)"
                stroke="var(--warning)"
                strokeWidth={2}
              />
              <circle cx={sunX} cy={sunY} r={3} fill="var(--warning)" />
            </g>
          )}
        </svg>

        {/* Center Readout */}
        {!empty && (
          <div className="pointer-events-none absolute inset-x-0 bottom-2 flex flex-col items-center text-center">
            <span className="font-headline text-4xl font-bold tracking-tight text-ink tabular-nums leading-none">
              {percentage}%
            </span>
            <span className="mt-1.5 text-[13px] font-medium text-ink-2 tabular-nums">
              {getRatingLabel(rating)}
              {total > 0 ? ` · ${completed} of ${total}` : ""}
            </span>
          </div>
        )}
      </div>

      {/* Wake / Sleep time anchors (clickable when editableSchedule is enabled) */}
      {!empty && (
        <div className="mt-1 flex w-full max-w-[260px] items-center justify-between px-3 text-[12px] font-semibold text-ink-3 tabular-nums">
          <span>{formatHourLabel(wakeHour)}</span>
          {editableSchedule && (
            <button
              type="button"
              onClick={() => setEditing((v) => !v)}
              className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium text-ink-3 hover:bg-surface-2 hover:text-lavender transition-colors"
              title="Customize wake & sleep hours"
            >
              <span className="material-symbols-outlined text-[13px]">
                schedule
              </span>
              {editing ? "Done" : "Hours"}
            </button>
          )}
          <span>{formatHourLabel(sleepHour)}</span>
        </div>
      )}

      {/* Inline Night Owl / Schedule Editor */}
      {editableSchedule && editing && (
        <div className="mt-3 w-full max-w-[260px] rounded-xl border border-line bg-surface-2/80 p-3 space-y-2.5 text-left">
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((p) => {
              const active = wakeHour === p.wake && sleepHour === p.sleep;
              return (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => setDaySchedule(p.wake, p.sleep)}
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors",
                    active
                      ? "border-lavender/50 bg-indigo/20 text-ink"
                      : "border-line bg-bg text-ink-3 hover:text-ink",
                  )}
                >
                  {p.label}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <label className="flex flex-col gap-1">
              <span className="text-[11px] font-medium text-ink-3">Start</span>
              <select
                value={wakeHour}
                onChange={(e) => setDaySchedule(Number(e.target.value), sleepHour)}
                className="rounded-lg border border-line bg-bg px-2 py-1.5 text-[12px] text-ink focus:border-lavender focus:outline-none"
              >
                {HOURS.map((h) => (
                  <option key={h} value={h}>
                    {formatHourLabel(h)}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[11px] font-medium text-ink-3">End</span>
              <select
                value={sleepHour}
                onChange={(e) => setDaySchedule(wakeHour, Number(e.target.value))}
                className="rounded-lg border border-line bg-bg px-2 py-1.5 text-[12px] text-ink focus:border-lavender focus:outline-none"
              >
                {HOURS.map((h) => (
                  <option key={h} value={h}>
                    {formatHourLabel(h)}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
