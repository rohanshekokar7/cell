import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: "neutral" | "primary" | "accent" | "success" | "warning" | "danger" | "info";
}

const TONE_CLASSES: Record<NonNullable<BadgeProps["tone"]>, string> = {
  neutral: "bg-[var(--color-surface-muted)] text-[var(--color-ink)] border-[var(--color-border)]",
  primary: "bg-[var(--color-primary)] text-white border-transparent",
  accent: "bg-[#fef3c7] text-[#78350f] border-[#fcd34d]",
  success: "bg-[var(--color-success-bg)] text-[var(--color-success-ink)] border-[#a7f3d0]",
  warning: "bg-[var(--color-warning-bg)] text-[var(--color-warning-ink)] border-[#fde68a]",
  danger: "bg-[var(--color-danger-bg)] text-[var(--color-danger-ink)] border-[#fecaca]",
  info: "bg-[var(--color-info-bg)] text-[var(--color-info-ink)] border-[#bfdbfe]",
};

export function Badge({ className, tone = "neutral", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-[var(--radius-pill)] border px-2.5 py-0.5 text-xs font-semibold leading-5",
        TONE_CLASSES[tone],
        className
      )}
      {...props}
    />
  );
}
