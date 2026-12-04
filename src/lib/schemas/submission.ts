import { z } from "zod";
import { SubmissionType } from "@prisma/client";
import { countWords } from "@/lib/utils";

export function createSubmissionSchema(maxAbstractWords: number) {
  return z.object({
    title: z.string().trim().min(5, "Paper title must be at least 5 characters.").max(260),
    topicId: z.string().min(1, "Please select a discussion track."),
    type: z.nativeEnum(SubmissionType),
    abstract: z
      .string()
      .trim()
      .min(20, "Abstract must be at least 20 characters.")
      .refine(
        (val) => countWords(val) <= maxAbstractWords,
        `Abstract must not exceed ${maxAbstractWords} words.`
      ),
    keywords: z.string().trim().min(2, "Enter at least one keyword.").max(280),
    correspondingAuthorName: z
      .string()
      .trim()
      .min(2, "Corresponding author name is required.")
      .max(140),
    correspondingAuthorEmail: z
      .string()
      .trim()
      .email("Valid corresponding author email is required.")
      .max(180),
    correspondingAuthorAffiliation: z
      .string()
      .trim()
      .min(2, "Corresponding author affiliation is required.")
      .max(180),
    coAuthors: z
      .array(
        z.object({
          name: z.string().trim().min(2, "Co-author name is required.").max(140),
          email: z.string().trim().email("Valid co-author email is required.").max(180),
          affiliation: z.string().trim().min(2, "Affiliation is required.").max(180),
        })
      )
      .max(10)
      .default([]),
    fileName: z.string().min(1, "Please upload your manuscript file (PDF or DOCX)."),
    fileUrl: z.string().min(1),
    storageKey: z.string().min(1),
    mimeType: z.string().min(1),
    sizeBytes: z.number().int().positive(),
    originalityDeclared: z.literal(true, {
      error: "You must affirm the originality declaration.",
    }),
    consentGiven: z.literal(true, {
      error: "You must accept the privacy consent.",
    }),
  });
}

export type SubmissionFormValues = z.infer<ReturnType<typeof createSubmissionSchema>>;
