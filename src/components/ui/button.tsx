import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-[var(--radius-md)] font-semibold transition-colors cursor-pointer disabled:pointer-events-none disabled:opacity-50 min-h-[44px] px-4 py-2 text-sm",
  {
    variants: {
      variant: {
        primary:
          "bg-[var(--color-primary)] text-[var(--color-primary-foreground)] hover:bg-[var(--color-primary-hover)] shadow-sm",
        accent:
          "bg-[var(--color-accent)] text-[var(--color-accent-foreground)] hover:bg-[var(--color-accent-hover)] shadow-sm",
        secondary:
          "bg-[var(--color-surface-muted)] text-[var(--color-ink)] hover:bg-[#e5e1d8] border border-[var(--color-border)]",
        outline:
          "border border-[var(--color-primary)] text-[var(--color-primary)] bg-transparent hover:bg-[var(--color-primary)] hover:text-white",
        ghost: "bg-transparent text-[var(--color-ink)] hover:bg-[var(--color-surface-muted)]",
        danger:
          "bg-[#b91c1c] text-white hover:bg-[#991b1b]",
      },
      size: {
        sm: "min-h-[38px] px-3 py-1.5 text-xs",
        md: "min-h-[44px] px-5 py-2.5 text-sm",
        lg: "min-h-[48px] px-6 py-3 text-base",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = "button", ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
);
Button.displayName = "Button";
