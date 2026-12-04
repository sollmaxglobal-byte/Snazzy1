import { useEffect, useState } from "react";
import { CheckCircle2, Clock } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

/**
 * Free-plan limit notice. While `PLAN_LIMIT_REACHED` is true the whole site is
 * replaced by the payment confirmation screen: it reports the upgrade as paid
 * and counts down for 10 minutes, after which every route opens normally.
 * Set the flag to false (or remove this component from the root layout) once
 * the account no longer needs the gate at all.
 */
export const PLAN_LIMIT_REACHED = true;

/** How long the confirmation screen stays up before the website opens. */
export const UNLOCK_DELAY_MS = 10 * 60 * 1000;

const DEADLINE_KEY = "wb_payment_unlock_at";

function readDeadline(): number {
  const fallback = Date.now() + UNLOCK_DELAY_MS;
  if (typeof window === "undefined") return fallback;
  const stored = Number(window.localStorage.getItem(DEADLINE_KEY));
  if (Number.isFinite(stored) && stored > 0) return stored;
  try {
    window.localStorage.setItem(DEADLINE_KEY, String(fallback));
  } catch {
    /* storage unavailable — the countdown simply restarts on reload */
  }
  return fallback;
}

function formatCountdown(ms: number) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const minutes = String(Math.floor(total / 60)).padStart(2, "0");
  const seconds = String(total % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

/**
 * Counts down to the stored unlock deadline. Starts locked so the server and
 * first client render agree, then resolves on the client.
 */
export function useUnlockCountdown() {
  const [remainingMs, setRemainingMs] = useState(UNLOCK_DELAY_MS);

  useEffect(() => {
    const deadline = readDeadline();
    const tick = () => setRemainingMs(Math.max(0, deadline - Date.now()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  return { remainingMs, unlocked: remainingMs <= 0 };
}

export function PlanLimitLock({ remainingMs = UNLOCK_DELAY_MS }: { remainingMs?: number }) {
  const progress = Math.min(1, Math.max(0, 1 - remainingMs / UNLOCK_DELAY_MS));
  const radius = 54;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#12100e] px-4 py-10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(180,140,80,0.22),transparent_60%),radial-gradient(ellipse_at_bottom,rgba(34,120,70,0.28),transparent_55%)]"
      />
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-white/10 bg-[#1b1815]/95 p-8 text-center shadow-2xl backdrop-blur">
        <div className="flex justify-center [&_.brand-logo]:text-amber-100">
          <BrandLogo onDark />
        </div>

        <div className="mx-auto mt-7 flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
          <CheckCircle2 className="h-7 w-7" />
        </div>

        <p className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-300/80">
          Payment completed successfully
        </p>
        <h1 className="mt-3 font-display text-2xl leading-snug text-amber-50 sm:text-3xl">
          Your Professional plan is now active
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-amber-50/70">
          Thank you for upgrading. Your website opens automatically as soon as the timer below
          finishes.
        </p>

        <div className="relative mx-auto mt-8 flex h-40 w-40 items-center justify-center">
          <svg viewBox="0 0 128 128" className="absolute inset-0 h-full w-full -rotate-90">
            <circle
              cx="64"
              cy="64"
              r={radius}
              fill="none"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="8"
            />
            <circle
              cx="64"
              cy="64"
              r={radius}
              fill="none"
              stroke="#34d399"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - progress)}
              className="transition-[stroke-dashoffset] duration-1000 ease-linear"
            />
          </svg>
          <div className="relative">
            <p className="font-display text-4xl tabular-nums text-amber-50">
              {formatCountdown(remainingMs)}
            </p>
            <p className="mt-1 flex items-center justify-center gap-1 text-[11px] uppercase tracking-widest text-amber-50/50">
              <Clock className="h-3 w-3" /> minutes
            </p>
          </div>
        </div>

        <p className="mt-6 text-xs leading-relaxed text-amber-50/40">
          Keep this page open — no further action is needed. The website unlocks completely when
          the timer reaches zero.
        </p>
      </div>
    </div>
  );
}
