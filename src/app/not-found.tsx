"use client";

import React from "react";
import Link from "next/link";
import { DayArc } from "@/components/ui/DayArc";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-bg flex flex-col items-center justify-center px-6 text-center">
      <DayArc completed={0} total={1} empty showSunMarker={false} className="mb-4 w-48" />
      <h1 className="font-headline text-2xl font-bold text-ink mb-2">
        We couldn&apos;t find that page.
      </h1>
      <p className="text-[14px] text-ink-2 max-w-sm mb-7">
        The link may be outdated or the page has moved.
      </p>
      <div className="flex items-center gap-3">
        <Link href="/today" className="btn-primary">
          Go to Today
        </Link>
        <Link href="/" className="btn-secondary">
          Home
        </Link>
      </div>
    </div>
  );
}
