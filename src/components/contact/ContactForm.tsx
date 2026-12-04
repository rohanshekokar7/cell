"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Send } from "lucide-react";
import { contactSchema, type ContactFormValues } from "@/lib/schemas/contact";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";

export function ContactForm() {
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [submittedId, setSubmittedId] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: "",
      email: "",
      subject: "",
      message: "",
    },
  });

  const onSubmit = async (values: ContactFormValues) => {
    setServerError(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) {
        setServerError(data.error || "Unable to submit message.");
        return;
      }
      setSubmittedId(data.id);
      reset();
    } catch {
      setServerError("Network error while sending message. Your inputs are preserved.");
    }
  };

  if (submittedId) {
    return (
      <div
        role="status"
        className="rounded-[var(--radius-xl)] border border-[#a7f3d0] bg-[var(--color-success-bg)] p-6 space-y-3"
      >
        <div className="flex items-center gap-2 text-[var(--color-success-ink)] font-bold text-lg">
          <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
          Message received
        </div>
        <p className="text-sm text-[var(--color-ink)]">
          Thank you for contacting the Secretariat. Reference ID:{" "}
          <strong className="font-mono">{submittedId}</strong>.
        </p>
        <Button variant="secondary" size="sm" onClick={() => setSubmittedId(null)}>
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      {serverError ? (
        <div
          role="alert"
          className="rounded-[var(--radius-md)] border border-[#fecaca] bg-[var(--color-danger-bg)] p-3.5 text-sm font-medium text-[var(--color-danger-ink)]"
        >
          {serverError}
        </div>
      ) : null}

      <div>
        <Label htmlFor="contact-name" required>
          Full Name
        </Label>
        <Input
          id="contact-name"
          autoComplete="name"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? "contact-name-error" : undefined}
          {...register("name")}
        />
        {errors.name ? (
          <p id="contact-name-error" className="mt-1.5 text-xs font-medium text-[#b91c1c]">
            {errors.name.message}
          </p>
        ) : null}
      </div>

      <div>
        <Label htmlFor="contact-email" required>
          Email Address
        </Label>
        <Input
          id="contact-email"
          type="email"
          autoComplete="email"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "contact-email-error" : undefined}
          {...register("email")}
        />
        {errors.email ? (
          <p id="contact-email-error" className="mt-1.5 text-xs font-medium text-[#b91c1c]">
            {errors.email.message}
          </p>
        ) : null}
      </div>

      <div>
        <Label htmlFor="contact-subject" required>
          Subject
        </Label>
        <Input
          id="contact-subject"
          aria-invalid={Boolean(errors.subject)}
          aria-describedby={errors.subject ? "contact-subject-error" : undefined}
          {...register("subject")}
        />
        {errors.subject ? (
          <p id="contact-subject-error" className="mt-1.5 text-xs font-medium text-[#b91c1c]">
            {errors.subject.message}
          </p>
        ) : null}
      </div>

      <div>
        <Label htmlFor="contact-message" required>
          Message
        </Label>
        <Textarea
          id="contact-message"
          rows={5}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? "contact-message-error" : undefined}
          {...register("message")}
        />
        {errors.message ? (
          <p id="contact-message-error" className="mt-1.5 text-xs font-medium text-[#b91c1c]">
            {errors.message.message}
          </p>
        ) : null}
      </div>

      <Button type="submit" variant="primary" size="lg" disabled={isSubmitting}>
        <Send className="h-4 w-4" aria-hidden="true" />
        {isSubmitting ? "Sending..." : "Send Message"}
      </Button>
    </form>
  );
}
