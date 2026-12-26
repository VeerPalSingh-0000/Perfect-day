"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { DayArc } from "@/components/ui/DayArc";
import { calculateDayRating, cn } from "@/lib/utils";

const DEMO_TASKS = [
  { id: "d1", title: "Review morning priorities", meta: "10 min · Planning", initialDone: true },
  { id: "d2", title: "Deep work session", meta: "45 min · Focus", initialDone: true },
  { id: "d3", title: "Evening journal reflection", meta: "5 min · Journal", initialDone: false },
];

const PILLARS = [
  {
    icon: "wb_twilight",
    title: "Plan with calm clarity",
    desc: "See your next task first and watch your Day Arc fill from morning to night. One tap adds a task; Undo catches mistakes.",
  },
  {
    icon: "event_repeat",
    title: "Keep going without guilt",
    desc: "Flexible habits, gentle streaks, and multi-day targets keep momentum steady. A low day reads “Started”, never “Failed”.",
  },
  {
    icon: "menu_book",
    title: "Reflect every night",
    desc: "A quiet writing space with mood tracking, daily prompts, and italic serif quotes — auto-saved privately to your account.",
  },
];

export function LandingPageContent() {
  const [doneIds, setDoneIds] = useState<string[]>(
    DEMO_TASKS.filter((t) => t.initialDone).map((t) => t.id),
  );

  const toggleDemoTask = (id: string) => {
    setDoneIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const completed = doneIds.length;
  const total = DEMO_TASKS.length;
  const pct = Math.round((completed / total) * 100);
  const rating = calculateDayRating(pct);

  return (
    <div className="min-h-screen bg-bg text-ink">
      {/* Top Bar */}
      <nav className="sticky top-0 z-50 border-b border-line bg-bg/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1120px] items-center justify-between px-4 md:px-6 lg:px-10">
          <Link href="/" className="flex items-center gap-2.5">
            <Image
              src="/logo.svg"
              alt="SIRA"
              width={28}
              height={28}
              priority
              className="h-7 w-7 object-contain"
            />
            <span className="font-headline text-base font-extrabold tracking-tight text-ink">
              SIRA
            </span>
          </Link>
          <Link href="/login" className="btn-primary !min-h-[40px] !px-4">
            Open SIRA
          </Link>
        </div>
      </nav>

      {/* Hero with Interactive Live Day Arc */}
      <main>
        <section className="mx-auto max-w-[1120px] px-4 md:px-6 lg:px-10 pt-14 pb-20 md:pt-24 md:pb-28">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Left Copy */}
            <div className="lg:col-span-7">
              <h1
                className="font-headline font-extrabold tracking-[-0.035em] leading-[1.02] text-ink"
                style={{ fontSize: "clamp(2.75rem, 7vw, 5.25rem)" }}
              >
                Build a day you&apos;re{" "}
                <span
                  className="bg-clip-text text-transparent"
                  style={{ backgroundImage: "var(--daybreak-gradient)" }}
                >
                  proud of.
                </span>
              </h1>
              <p className="mt-6 max-w-[52ch] text-[17px] leading-relaxed text-ink-2">
                Plan tasks, keep habits, and reflect each night inside a calm,
                ink-dark space designed around one visual: your day filling as
                you live it.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href="/login" className="btn-primary !min-h-[48px] !px-6">
                  Start free
                </Link>
                <a href="#features" className="btn-secondary !min-h-[48px] !px-6">
                  See features
                </a>
              </div>

              <p className="mt-5 text-[13px] font-medium text-ink-3">
                Free · Works offline · Private to your account
              </p>
            </div>

            {/* Right Interactive Demo Card */}
            <div className="lg:col-span-5">
              <div className="db-card p-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[13px] font-semibold text-ink-2">
                    Try it — tick a task
                  </span>
                  <span className="text-[12px] font-semibold text-ink-3 tabular-nums">
                    {completed}/{total} done
                  </span>
                </div>

                <DayArc
                  completed={completed}
                  total={total}
                  rating={rating}
                  className="my-2"
                />

                <div className="mt-5 space-y-2 border-t border-line pt-4">
                  {DEMO_TASKS.map((task) => {
                    const checked = doneIds.includes(task.id);
                    return (
                      <button
                        key={task.id}
                        type="button"
                        onClick={() => toggleDemoTask(task.id)}
                        className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left transition-colors hover:bg-surface-2"
                      >
                        <span
                          className={cn(
                            "flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition-colors",
                            checked
                              ? "border-success bg-success/15 text-success"
                              : "border-line-strong text-transparent",
                          )}
                        >
                          <span className="material-symbols-outlined text-[16px]">
                            check
                          </span>
                        </span>
                        <div className="min-w-0 flex-1">
                          <p
                            className={cn(
                              "text-[14px] font-medium truncate transition-colors",
                              checked
                                ? "text-ink-3 line-through"
                                : "text-ink",
                            )}
                          >
                            {task.title}
                          </p>
                          <p className="text-[12px] text-ink-3">{task.meta}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Three Focused Pillars */}
        <section
          id="features"
          className="border-t border-line bg-surface-1/40 py-20 md:py-24"
        >
          <div className="mx-auto max-w-[1120px] px-4 md:px-6 lg:px-10">
            <h2 className="font-headline text-2xl md:text-3xl font-bold tracking-tight text-ink mb-3">
              Everything your day needs
            </h2>
            <p className="text-[15px] text-ink-2 max-w-[54ch] mb-10">
              Quiet tools that stay out of your way until you need them.
            </p>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {PILLARS.map((pillar) => (
                <div key={pillar.title} className="db-card p-6">
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-accent/12 text-accent">
                    <span className="material-symbols-outlined text-[22px]">
                      {pillar.icon}
                    </span>
                  </div>
                  <h3 className="font-headline text-[17px] font-bold text-ink mb-2">
                    {pillar.title}
                  </h3>
                  <p className="text-[14px] leading-relaxed text-ink-2">
                    {pillar.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Closing CTA */}
        <section className="mx-auto max-w-[1120px] px-4 md:px-6 lg:px-10 py-20 md:py-24">
          <div className="db-card flex flex-col items-start justify-between gap-6 p-8 md:flex-row md:items-center md:p-10">
            <div>
              <h2 className="font-headline text-2xl md:text-3xl font-bold tracking-tight text-ink">
                Ready for a calmer day?
              </h2>
              <p className="mt-2 text-[15px] text-ink-2">
                Sign in with Google and start planning in seconds.
              </p>
            </div>
            <Link href="/login" className="btn-primary !min-h-[48px] !px-7 shrink-0">
              Open SIRA
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
