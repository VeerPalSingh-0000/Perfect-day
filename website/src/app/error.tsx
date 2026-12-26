"use client";

import React from "react";
import Link from "next/link";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen bg-bg flex flex-col items-center justify-center px-6 text-center">
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-danger/30 bg-danger/10 text-danger">
        <span className="material-symbols-outlined text-3xl">error</span>
      </div>
      <h1 className="font-headline text-2xl font-bold text-ink mb-2">
        This page didn&apos;t load.
      </h1>
      <p className="text-[14px] text-ink-2 max-w-sm mb-7">
        Something interrupted this view. Try again or return to Today.
      </p>
      <div className="flex items-center gap-3">
        <button onClick={reset} className="btn-primary">
          Try again
        </button>
        <Link href="/today" className="btn-secondary">
          Go to Today
        </Link>
      </div>
    </div>
  );
}
