"use client";

import * as React from "react";
import Link from "next/link";
import { SubmissionType } from "@prisma/client";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, FileText, Plus, Trash2, Upload } from "lucide-react";
import { createSubmissionSchema, type SubmissionFormValues } from "@/lib/schemas/submission";
import { countWords } from "@/lib/utils";
import { trackEvent } from "@/lib/analytics";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input, Label, Select, Textarea } from "@/components/ui/input";

interface TopicOption {
  id: string;
  slug: string;
  trackCode: string;
  title: string;
}

interface InitialSubmissionData {
  id: string;
  title: string;
  topicId: string;
  type: SubmissionType;
  abstract: string;
  keywords: string;
  correspondingAuthorName: string;
  correspondingAuthorEmail: string;
  correspondingAuthorAffiliation: string;
  coAuthors: Array<{ name: string; email: string; affiliation: string }>;
  fileName: string;
  fileUrl: string;
  storageKey: string;
  mimeType: string;
  sizeBytes: number;
}

export function SubmissionForm({
  topics,
  maxAbstractWords,
  maxFileSizeMb,
  defaultTopicId,
  prefillAuthor,
  editData,
}: {
  topics: TopicOption[];
  maxAbstractWords: number;
  maxFileSizeMb: number;
  defaultTopicId?: string;
  prefillAuthor: { name: string; email: string; affiliation: string };
  editData?: InitialSubmissionData | null;
}) {
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [uploading, setUploading] = React.useState(false);
  const [submitted, setSubmitted] = React.useState<{
    submissionCode: string;
    isEdit: boolean;
  } | null>(null);

  const schema = React.useMemo(
    () => createSubmissionSchema(maxAbstractWords),
    [maxAbstractWords]
  );

  const {
    register,
    control,
    watch,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SubmissionFormValues>({
    resolver: zodResolver(schema) as never,
    defaultValues: editData
      ? {
          title: editData.title,
          topicId: editData.topicId,
          type: editData.type,
          abstract: editData.abstract,
          keywords: editData.keywords,
          correspondingAuthorName: editData.correspondingAuthorName,
          correspondingAuthorEmail: editData.correspondingAuthorEmail,
          correspondingAuthorAffiliation: editData.correspondingAuthorAffiliation,
          coAuthors: editData.coAuthors,
          fileName: editData.fileName,
          fileUrl: editData.fileUrl,
          storageKey: editData.storageKey,
          mimeType: editData.mimeType,
          sizeBytes: editData.sizeBytes,
          originalityDeclared: true,
          consentGiven: true,
        }
      : {
          title: "",
          topicId: defaultTopicId || topics[0]?.id || "",
          type: SubmissionType.ABSTRACT,
          abstract: "",
          keywords: "",
          correspondingAuthorName: prefillAuthor.name,
          correspondingAuthorEmail: prefillAuthor.email,
          correspondingAuthorAffiliation: prefillAuthor.affiliation,
          coAuthors: [],
          fileName: "",
          fileUrl: "",
          storageKey: "",
          mimeType: "",
          sizeBytes: 0,
          originalityDeclared: undefined as unknown as true,
          consentGiven: undefined as unknown as true,
        },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "coAuthors",
  });

  const abstractText = watch("abstract") || "";
  const wordCount = countWords(abstractText);
  const uploadedFileName = watch("fileName");

  const handleFileUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    setServerError(null);
    const fd = new FormData();
    fd.append("kind", "document");
    fd.append("folder", "submissions");
    fd.append("file", file);

    try {
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setServerError(data.error || "File upload failed.");
        return;
      }
      setValue("fileName", data.file.fileName, { shouldValidate: true });
      setValue("fileUrl", data.file.fileUrl, { shouldValidate: true });
      setValue("storageKey", data.file.storageKey, { shouldValidate: true });
      setValue("mimeType", data.file.mimeType, { shouldValidate: true });
      setValue("sizeBytes", data.file.sizeBytes, { shouldValidate: true });
    } catch {
      setServerError("Network error while uploading manuscript.");
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = async (values: SubmissionFormValues) => {
    setServerError(null);
    trackEvent("submission_create", { path: "/submission" });

    try {
      const url = editData
        ? `/api/submissions/${editData.id}`
        : "/api/submissions";
      const res = await fetch(url, {
        method: editData ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) {
        setServerError(data.error || "Unable to save submission.");
        return;
      }
      setSubmitted({
        submissionCode: editData ? data.item.submissionCode : data.submissionCode,
        isEdit: Boolean(editData),
      });
    } catch {
      setServerError("Network error while submitting. Your entries are preserved.");
    }
  };

  if (submitted) {
    return (
      <Card className="border-[#a7f3d0] bg-[var(--color-success-bg)]">
        <CardHeader>
          <div className="flex items-center gap-2 text-[var(--color-success-ink)] font-bold text-xl">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            {submitted.isEdit ? "Submission Updated" : "Paper Submission Received"}
          </div>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-[var(--color-ink)]">
          <p>
            Your submission has been recorded and a confirmation email has been sent to your corresponding author email address.
          </p>
          <div className="rounded-[var(--radius-md)] border border-[#a7f3d0] bg-white p-4">
            <p className="text-xs uppercase font-bold text-[var(--color-ink-muted)]">
              Submission ID
            </p>
            <p className="font-mono text-xl font-bold text-[var(--color-primary)] mt-1">
              {submitted.submissionCode}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link href="/account" className={buttonVariants({ variant: "primary" })}>
              Manage in My Account
            </Link>
            <Link href="/conference" className={buttonVariants({ variant: "outline" })}>
              View Conference Tracks
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <h2 className="font-display text-2xl font-bold text-[var(--color-primary)]">
          {editData ? "Edit Submission" : "Submit Paper / Abstract"}
        </h2>
      </CardHeader>
      <CardContent>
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
            <Label htmlFor="sub-title" required>
              Paper / Abstract Title
            </Label>
            <Input
              id="sub-title"
              aria-invalid={Boolean(errors.title)}
              {...register("title")}
            />
            {errors.title ? (
              <p className="mt-1 text-xs font-medium text-[#b91c1c]">{errors.title.message}</p>
            ) : null}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="sub-track" required>
                Discussion Track
              </Label>
              <Select id="sub-track" {...register("topicId")}>
                {topics.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.trackCode} — {t.title}
                  </option>
                ))}
              </Select>
              {errors.topicId ? (
                <p className="mt-1 text-xs font-medium text-[#b91c1c]">{errors.topicId.message}</p>
              ) : null}
            </div>

            <div>
              <Label htmlFor="sub-type" required>
                Submission Type
              </Label>
              <Select id="sub-type" {...register("type")}>
                <option value="ABSTRACT">Abstract</option>
                <option value="FULL_PAPER">Full Paper</option>
                <option value="CASE_STUDY">Case Study</option>
                <option value="PITCH_DECK">Pitch Deck</option>
              </Select>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="sub-abstract" required>
                Abstract
              </Label>
              <span
                aria-live="polite"
                className={
                  wordCount > maxAbstractWords
                    ? "text-xs font-bold text-[#b91c1c]"
                    : "text-xs font-semibold text-[var(--color-ink-muted)]"
                }
              >
                {wordCount} / {maxAbstractWords} words
              </span>
            </div>
            <Textarea
              id="sub-abstract"
              rows={6}
              aria-invalid={Boolean(errors.abstract)}
              {...register("abstract")}
            />
            {errors.abstract ? (
              <p className="mt-1 text-xs font-medium text-[#b91c1c]">{errors.abstract.message}</p>
            ) : null}
          </div>

          <div>
            <Label htmlFor="sub-keywords" required>
              Keywords (comma-separated)
            </Label>
            <Input
              id="sub-keywords"
              placeholder="entrepreneurship, venture capital, innovation policy"
              aria-invalid={Boolean(errors.keywords)}
              {...register("keywords")}
            />
            {errors.keywords ? (
              <p className="mt-1 text-xs font-medium text-[#b91c1c]">{errors.keywords.message}</p>
            ) : null}
          </div>

          <fieldset className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-bg)] p-4 space-y-4">
            <legend className="px-1 text-sm font-bold text-[var(--color-primary)]">
              Corresponding Author
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="ca-name" required>
                  Full Name
                </Label>
                <Input id="ca-name" {...register("correspondingAuthorName")} />
                {errors.correspondingAuthorName ? (
                  <p className="mt-1 text-xs font-medium text-[#b91c1c]">
                    {errors.correspondingAuthorName.message}
                  </p>
                ) : null}
              </div>
              <div>
                <Label htmlFor="ca-email" required>
                  Email
                </Label>
                <Input id="ca-email" type="email" {...register("correspondingAuthorEmail")} />
                {errors.correspondingAuthorEmail ? (
                  <p className="mt-1 text-xs font-medium text-[#b91c1c]">
                    {errors.correspondingAuthorEmail.message}
                  </p>
                ) : null}
              </div>
              <div>
                <Label htmlFor="ca-aff" required>
                  Affiliation
                </Label>
                <Input id="ca-aff" {...register("correspondingAuthorAffiliation")} />
                {errors.correspondingAuthorAffiliation ? (
                  <p className="mt-1 text-xs font-medium text-[#b91c1c]">
                    {errors.correspondingAuthorAffiliation.message}
                  </p>
                ) : null}
              </div>
            </div>
          </fieldset>

          {/* Repeatable Co-Authors */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[var(--color-primary)]">
                Co-Authors (optional)
              </h3>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => append({ name: "", email: "", affiliation: "" })}
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add Co-Author
              </Button>
            </div>

            {fields.map((field, index) => (
              <div
                key={field.id}
                className="grid grid-cols-1 sm:grid-cols-12 gap-3 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white p-3 items-end"
              >
                <div className="sm:col-span-4">
                  <Label htmlFor={`co-name-${index}`} required>
                    Name
                  </Label>
                  <Input id={`co-name-${index}`} {...register(`coAuthors.${index}.name`)} />
                </div>
                <div className="sm:col-span-3">
                  <Label htmlFor={`co-email-${index}`} required>
                    Email
                  </Label>
                  <Input
                    id={`co-email-${index}`}
                    type="email"
                    {...register(`coAuthors.${index}.email`)}
                  />
                </div>
                <div className="sm:col-span-4">
                  <Label htmlFor={`co-aff-${index}`} required>
                    Affiliation
                  </Label>
                  <Input
                    id={`co-aff-${index}`}
                    {...register(`coAuthors.${index}.affiliation`)}
                  />
                </div>
                <div className="sm:col-span-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => remove(index)}
                    aria-label={`Remove co-author ${index + 1}`}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] text-[#b91c1c] hover:bg-[var(--color-danger-bg)] cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* File Upload */}
          <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4 space-y-2">
            <Label htmlFor="sub-file" required>
              Manuscript File (PDF or DOCX, max {maxFileSizeMb} MB)
            </Label>
            <div className="flex flex-wrap items-center gap-3">
              <label
                htmlFor="sub-file"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-md)] bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--color-primary-hover)] cursor-pointer"
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                {uploading ? "Uploading..." : uploadedFileName ? "Replace File" : "Upload PDF / DOCX"}
              </label>
              <input
                id="sub-file"
                type="file"
                accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                className="sr-only"
                onChange={(e) => handleFileUpload(e.target.files?.[0])}
              />
              {uploadedFileName ? (
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--color-primary)]">
                  <FileText className="h-4 w-4" aria-hidden="true" />
                  {uploadedFileName}
                </span>
              ) : null}
            </div>
            {errors.fileName ? (
              <p className="text-xs font-medium text-[#b91c1c]">{errors.fileName.message}</p>
            ) : null}
          </div>

          <div className="space-y-3 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white p-4">
            <label className="flex items-start gap-3 text-sm cursor-pointer">
              <input
                type="checkbox"
                className="mt-1 h-4 w-4 shrink-0"
                {...register("originalityDeclared")}
              />
              <span>
                I declare that this manuscript is original work and complies with the{" "}
                <Link
                  href="/policies/guidelines"
                  target="_blank"
                  className="font-semibold text-[var(--color-primary)] underline"
                >
                  Author Guidelines &amp; Originality Policy
                </Link>
                .
              </span>
            </label>
            {errors.originalityDeclared ? (
              <p className="text-xs font-medium text-[#b91c1c]">
                {errors.originalityDeclared.message}
              </p>
            ) : null}

            <label className="flex items-start gap-3 text-sm cursor-pointer">
              <input
                type="checkbox"
                className="mt-1 h-4 w-4 shrink-0"
                {...register("consentGiven")}
              />
              <span>
                I consent to the{" "}
                <Link
                  href="/policies/privacy"
                  target="_blank"
                  className="font-semibold text-[var(--color-primary)] underline"
                >
                  Privacy Policy
                </Link>{" "}
                regarding author metadata and editorial communication.
              </span>
            </label>
            {errors.consentGiven ? (
              <p className="text-xs font-medium text-[#b91c1c]">
                {errors.consentGiven.message}
              </p>
            ) : null}
          </div>

          <Button type="submit" variant="accent" size="lg" disabled={isSubmitting || uploading}>
            {isSubmitting
              ? "Saving..."
              : editData
              ? "Save Submission Changes"
              : "Submit Paper"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
