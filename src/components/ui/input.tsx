import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      "w-full min-h-[46px] rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-white px-3.5 py-2.5 text-base text-[var(--color-ink)] placeholder:text-[#64748b] aria-[invalid=true]:border-[#b91c1c]",
      className
    )}
    {...props}
  />
));
Input.displayName = "Input";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "w-full min-h-[112px] rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-white px-3.5 py-2.5 text-base text-[var(--color-ink)] placeholder:text-[#64748b] aria-[invalid=true]:border-[#b91c1c]",
      className
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      "w-full min-h-[46px] rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-white px-3.5 py-2.5 text-base text-[var(--color-ink)] aria-[invalid=true]:border-[#b91c1c]",
      className
    )}
    {...props}
  >
    {children}
  </select>
));
Select.displayName = "Select";

export function Label({
  className,
  required,
  children,
  ...props
}: React.LabelHTMLAttributes<HTMLLabelElement> & { required?: boolean }) {
  return (
    <label
      className={cn("block text-sm font-semibold text-[var(--color-ink)] mb-1.5", className)}
      {...props}
    >
      {children}
      {required ? (
        <span className="ml-1 text-[#b91c1c]" aria-hidden="true">
          *
        </span>
      ) : null}
    </label>
  );
}
