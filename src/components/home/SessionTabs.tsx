"use client";

import * as React from "react";
import { SessionKind } from "@prisma/client";
import { Calendar, Clock, MapPin, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface SessionItem {
  id: string;
  kind: SessionKind;
  title: string;
  description: string;
  dateText: string;
  timeText: string;
  room: string;
  seatLimit: number | null;
  speakers: Array<{
    speaker: {
      id: string;
      name: string;
      designation: string;
      organisation: string;
    };
  }>;
}

const TABS: Array<{ kind: SessionKind; label: string }> = [
  { kind: "PANEL", label: "Panel Discussion" },
  { kind: "KEYNOTE", label: "Keynote Session" },
  { kind: "WORKSHOP", label: "Workshop" },
];

export function SessionTabs({ sessions }: { sessions: SessionItem[] }) {
  const [activeTab, setActiveTab] = React.useState<SessionKind>("PANEL");
  const tabRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const baseId = React.useId();

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    let nextIndex: number | null = null;
    if (e.key === "ArrowRight") nextIndex = (index + 1) % TABS.length;
    else if (e.key === "ArrowLeft") nextIndex = (index - 1 + TABS.length) % TABS.length;
    else if (e.key === "Home") nextIndex = 0;
    else if (e.key === "End") nextIndex = TABS.length - 1;

    if (nextIndex !== null) {
      e.preventDefault();
      setActiveTab(TABS[nextIndex].kind);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  const filtered = sessions.filter((s) => s.kind === activeTab);

  return (
    <div>
      <div
        role="tablist"
        aria-label="Session formats"
        className="inline-flex flex-wrap gap-2 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-1.5 mb-6"
      >
        {TABS.map((tab, idx) => {
          const selected = activeTab === tab.kind;
          return (
            <button
              key={tab.kind}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              id={`${baseId}-tab-${tab.kind}`}
              role="tab"
              type="button"
              aria-selected={selected}
              aria-controls={`${baseId}-panel-${tab.kind}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActiveTab(tab.kind)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={cn(
                "min-h-[42px] rounded-[var(--radius-md)] px-4 py-2 text-sm font-semibold transition-colors cursor-pointer",
                selected
                  ? "bg-[var(--color-primary)] text-white shadow-xs"
                  : "text-[var(--color-ink)] hover:bg-white/70"
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div
        id={`${baseId}-panel-${activeTab}`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${activeTab}`}
        tabIndex={0}
      >
        {filtered.length === 0 ? (
          <p className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-6 text-sm text-[var(--color-ink-muted)]">
            Sessions for this track will be announced shortly.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {filtered.map((session) => (
              <Card key={session.id} className="flex flex-col justify-between">
                <CardHeader className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge tone={session.kind === "WORKSHOP" ? "info" : "accent"}>
                      {TABS.find((t) => t.kind === session.kind)?.label}
                    </Badge>
                    {session.kind === "WORKSHOP" && session.seatLimit ? (
                      <Badge tone="warning">
                        <Users className="h-3.5 w-3.5" aria-hidden="true" />
                        Seat limit: {session.seatLimit}
                      </Badge>
                    ) : null}
                  </div>
                  <h3 className="font-display text-xl font-bold text-[var(--color-primary)]">
                    {session.title}
                  </h3>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-[var(--color-ink-muted)] leading-relaxed">
                    {session.description}
                  </p>
                  <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2 rounded-[var(--radius-md)] bg-[var(--color-surface-muted)] p-3 text-xs text-[var(--color-ink)]">
                    <li className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-[var(--color-primary)] shrink-0" aria-hidden="true" />
                      <span>{session.dateText}</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-[var(--color-primary)] shrink-0" aria-hidden="true" />
                      <span>{session.timeText}</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[var(--color-primary)] shrink-0" aria-hidden="true" />
                      <span>{session.room}</span>
                    </li>
                  </ul>
                  {session.speakers.length > 0 ? (
                    <div className="text-xs text-[var(--color-ink)]">
                      <span className="font-semibold text-[var(--color-primary)]">Speakers: </span>
                      {session.speakers
                        .map((s) => `${s.speaker.name} (${s.speaker.organisation})`)
                        .join(", ")}
                    </div>
                  ) : null}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
