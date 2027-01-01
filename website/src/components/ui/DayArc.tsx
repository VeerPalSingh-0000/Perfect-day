"use client";

import React, { useId } from "react";
import { DayRating } from "@/types";
import { cn } from "@/lib/utils";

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
  className?: string;
}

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
  wakeHour = 6,
  sleepHour = 23,
  className,
}: DayArcProps) {
  const gradId = useId();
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

  // Sun marker position based on current time between wakeHour and sleepHour
  const now = new Date();
  const hourFloat = now.getHours() + now.getMinutes() / 60;
  const dayProgress = Math.max(
    0,
    Math.min(1, (hourFloat - wakeHour) / Math.max(1, sleepHour - wakeHour)),
  );
  const angle = Math.PI * (1 - dayProgress);
  const sunX = cx + r * Math.cos(angle);
  const sunY = cy - r * Math.sin(angle);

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
    <div className={cn("flex flex-col items-center", className)}>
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

      {/* Wake / Sleep time anchors */}
      {!empty && (
        <div className="mt-1 flex w-full max-w-[260px] items-center justify-between px-3 text-[12px] font-semibold text-ink-3 tabular-nums">
          <span>{wakeHour} AM</span>
          <span>{sleepHour > 12 ? `${sleepHour - 12} PM` : `${sleepHour} AM`}</span>
        </div>
      )}
    </div>
  );
}
