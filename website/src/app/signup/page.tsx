"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/useAuthStore";
import { signInWithGoogle } from "@/lib/auth";
import { OptimizedImage } from "@/components/ui/OptimizedImage";

export default function SignupPage() {
  const [error, setError] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [mounted, setMounted] = useState(false);
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const isLoading = useAuthStore((s) => s.isLoading);
  const isInitialized = useAuthStore((s) => s.isInitialized);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && isInitialized && !isLoading && user) {
      router.replace("/today");
    }
  }, [user, isLoading, isInitialized, router, mounted]);

  const handleGoogleSignUp = async () => {
    try {
      setError(null);
      setIsSigningIn(true);
      const signInUser = await signInWithGoogle();
      if (signInUser) router.push("/today");
    } catch {
      setError("Failed to sign up. Please check your connection and try again.");
      setIsSigningIn(false);
    }
  };

  if (!mounted || !isInitialized || isLoading || user) {
    return (
      <div
        className="min-h-dvh bg-bg flex items-center justify-center"
        suppressHydrationWarning
      >
        <div className="h-8 w-8 rounded-full border-2 border-line border-t-lavender animate-spin" />
      </div>
    );
  }

  return (
    <div
      className="relative min-h-dvh bg-bg text-ink flex flex-col items-center justify-center px-4 py-12"
      suppressHydrationWarning
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            "radial-gradient(500px circle at 15% 15%, rgba(255,157,208,0.12), transparent 62%), radial-gradient(500px circle at 85% 85%, rgba(79,68,226,0.14), transparent 62%)",
        }}
      />

      <div className="glass-card relative z-10 w-full max-w-[448px] p-6 sm:p-10 flex flex-col items-center text-center">
        <OptimizedImage
          src="/logo.svg"
          alt="SIRA"
          className="h-12 w-12 object-contain mb-6 drop-shadow-[0_0_16px_rgba(255,255,255,0.2)]"
          priority
        />

        <h1 className="font-headline text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
          Request Access
        </h1>
        <p className="mt-2 text-[14px] text-ink-2">
          Start building your daily routine today.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-5 w-full rounded-xl border border-danger/35 bg-danger/10 px-4 py-3 text-[13px] font-medium text-danger"
          >
            {error}
          </div>
        )}

        <button
          onClick={handleGoogleSignUp}
          disabled={isSigningIn}
          className="btn-cta mt-7 w-full !min-h-[48px]"
        >
          {isSigningIn ? (
            <>
              <span className="h-4 w-4 rounded-full border-2 border-current/30 border-t-current animate-spin" />
              <span>Authorizing...</span>
            </>
          ) : (
            <>
              <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="currentColor"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="currentColor"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                  fill="currentColor"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="currentColor"
                />
              </svg>
              <span>Join via Google</span>
            </>
          )}
        </button>

        <p className="mt-6 text-[13px] text-ink-3">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-lavender hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
