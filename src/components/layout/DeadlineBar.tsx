import Link from "next/link";
import { CalendarClock, ArrowRight } from "lucide-react";
import { ImportantDateItem } from "@/lib/event-config";

interface DeadlineBarProps {
  dates: ImportantDateItem[];
  timezone: string;
}

export function DeadlineBar({ dates, timezone }: DeadlineBarProps) {
  const barItems = dates
    .filter((d) => d.showInDeadlineBar)
    .slice(0, 3);

  const fallbackItems =
    barItems.length > 0 ? barItems : dates.slice(0, 3);

  if (fallbackItems.length === 0) return null;

  return (
    <div
      className="bg-[var(--color-primary)] text-white border-b border-white/15 text-xs sm:text-sm"
      role="region"
      aria-label="Key upcoming deadlines"
    >
      <div className="mx-auto max-w-[var(--container-max)] px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-x-6 gap-y-1.5">
        <div className="flex items-center gap-2 font-semibold text-[#fcd34d] shrink-0">
          <CalendarClock className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Key Dates ({timezone})</span>
        </div>
        <ul className="flex flex-wrap items-center gap-x-5 gap-y-1">
          {fallbackItems.map((item) => (
            <li key={item.id}>
              <Link
                href={item.targetRoute}
                className="inline-flex items-center gap-1.5 text-white/95 hover:text-[#fcd34d] underline-offset-4 hover:underline transition-colors py-0.5"
              >
                <span className="font-medium">{item.label}:</span>
                <span className="font-bold text-[#fde68a]">{item.displayDate}</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 opacity-80" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
