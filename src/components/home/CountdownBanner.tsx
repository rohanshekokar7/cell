"use client";

import * as React from "react";
import Link from "next/link";
import { Clock, ArrowRight } from "lucide-react";

interface CountdownBannerProps {
  label: string;
  targetIso: string | null;
  displayDate: string;
  targetRoute: string;
  timezone: string;
}

interface Remaining {
  days: number;
  hours: number;
  minutes: number;
}

function computeRemaining(targetIso: string): Remaining | null {
  const diff = new Date(targetIso).getTime() - Date.now();
  if (!Number.isFinite(diff) || diff <= 0) return null;
  const totalMinutes = Math.floor(diff / 60000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;
  return { days, hours, minutes };
}

export function CountdownBanner({
  label,
  targetIso,
  displayDate,
  targetRoute,
  timezone,
}: CountdownBannerProps) {
  const [remaining, setRemaining] = React.useState<Remaining | null>(null);

  React.useEffect(() => {
    if (!targetIso) return;
    const tick = () => {
      setRemaining(computeRemaining(targetIso));
    };
    const initial = setTimeout(tick, 0);
    const interval = setInterval(tick, 30000);
    return () => {
      clearTimeout(initial);
      clearInterval(interval);
    };
  }, [targetIso]);

  return (
    <div className="mt-8 rounded-[var(--radius-lg)] border border-white/15 bg-white/10 px-4 py-3.5 sm:px-5 backdrop-blur-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-2.5 text-sm text-slate-100">
          <Clock className="h-4 w-4 text-[#fcd34d] shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
          <div>
            <span className="font-semibold text-white">{label}:</span>{" "}
            <span className="font-bold text-[#fde68a]">{displayDate}</span>{" "}
            <span className="text-xs text-slate-300">({timezone})</span>
          </div>
        </div>

        {targetIso && remaining ? (
          <div className="flex items-center gap-3 text-xs sm:text-sm" aria-label="Time remaining">
            <div className="flex items-center gap-1.5 font-mono">
              <span className="rounded bg-white/15 px-2 py-1 font-bold text-white">
                {remaining.days}d
              </span>
              <span className="rounded bg-white/15 px-2 py-1 font-bold text-white">
                {String(remaining.hours).padStart(2, "0")}h
              </span>
              <span className="rounded bg-white/15 px-2 py-1 font-bold text-white">
                {String(remaining.minutes).padStart(2, "0")}m
              </span>
            </div>
            <Link
              href={targetRoute}
              className="inline-flex items-center gap-1 font-semibold text-[#fcd34d] hover:underline underline-offset-4"
            >
              Details <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <Link
            href={targetRoute}
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[#fcd34d] hover:underline underline-offset-4 shrink-0"
          >
            View milestone schedule <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        )}
      </div>
    </div>
  );
}
