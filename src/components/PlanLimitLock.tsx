import { Lock } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

/**
 * Free-plan limit notice. While `PLAN_LIMIT_REACHED` is true the whole site is
 * replaced by this screen — every route, including the admin area, is blocked
 * with no bypass. Set the flag to false (or remove this component from the root
 * layout) once the account has been upgraded to the Professional plan.
 */
export const PLAN_LIMIT_REACHED = true;

export function PlanLimitLock() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#12100e] px-4 py-10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(180,140,80,0.22),transparent_60%),radial-gradient(ellipse_at_bottom,rgba(120,30,30,0.25),transparent_55%)]"
      />
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-white/10 bg-[#1b1815]/95 p-8 text-center shadow-2xl backdrop-blur">
        <div className="flex justify-center [&_.brand-logo]:text-amber-100">
          <BrandLogo onDark />
        </div>

        <div className="mx-auto mt-7 flex h-14 w-14 items-center justify-center rounded-2xl border border-red-500/30 bg-red-500/10 text-red-400">
          <Lock className="h-6 w-6" />
        </div>

        <p className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-amber-300/80">
          Free plan limit reached
        </p>
        <h1 className="mt-3 font-display text-2xl leading-snug text-amber-50 sm:text-3xl">
          Your free account limit has been reached
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-amber-50/70">
          Your app has passed <strong className="text-amber-50">75 registered users</strong>. Kindly
          upgrade to the Professional plan of{" "}
          <strong className="font-semibold text-red-500">$45 per year</strong> to unlock your
          website.
        </p>

        <div className="mt-7 rounded-2xl border border-white/10 bg-white/5 px-4 py-4">
          <p className="text-xs uppercase tracking-widest text-amber-50/50">Professional plan</p>
          <p className="mt-1 font-display text-3xl text-red-500">$45</p>
          <p className="text-xs text-amber-50/60">per year</p>
        </div>

        <p className="mt-6 text-xs leading-relaxed text-amber-50/40">
          The website is unavailable to all visitors and administrators until the upgrade is
          completed.
        </p>
      </div>
    </div>
  );
}
