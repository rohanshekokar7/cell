import { z } from "zod";

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name (at least 2 characters).").max(120),
  email: z.string().trim().email("Please enter a valid email address.").max(180),
  subject: z.string().trim().min(3, "Please enter a brief subject.").max(160),
  message: z
    .string()
    .trim()
    .min(10, "Please enter at least 10 characters in your message.")
    .max(3000),
  turnstileToken: z.string().optional(),
});

export type ContactFormValues = z.infer<typeof contactSchema>;
