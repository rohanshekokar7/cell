import { z } from "zod";
import { HONORIFIC_TITLES } from "@/lib/countries";

export const gesRegistrationSchema = z.object({
  title: z.enum(HONORIFIC_TITLES),
  fullName: z.string().trim().min(2, "Full name is required.").max(140),
  email: z.string().trim().email("Valid email address is required.").max(180),
  phoneCountryCode: z.string().trim().min(1, "Country code is required.").max(16),
  phoneNumber: z
    .string()
    .trim()
    .min(6, "Valid phone number is required.")
    .max(24),
  organisation: z.string().trim().max(160).optional(),
  city: z.string().trim().max(100).optional(),
  country: z.string().trim().min(2, "Country is required.").max(100),
  consentGiven: z.literal(true, {
    error: "You must accept the privacy consent to register.",
  }),
  turnstileToken: z.string().optional(),
});

export const conferenceStep1Schema = z.object({
  title: z.enum(HONORIFIC_TITLES),
  fullName: z.string().trim().min(2, "Full name is required.").max(140),
  email: z.string().trim().email("Valid email address is required.").max(180),
  phoneCountryCode: z.string().trim().min(1, "Country code is required.").max(16),
  phoneNumber: z
    .string()
    .trim()
    .min(6, "Valid phone number is required.")
    .max(24),
  organisation: z
    .string()
    .trim()
    .min(2, "Organisation or institution is required.")
    .max(180),
  designation: z.string().trim().max(140).optional(),
  city: z.string().trim().max(100).optional(),
  country: z.string().trim().min(2, "Country is required.").max(100),
  participationType: z.enum(["Participant", "Student", "Speaker", "Other"]),
  sessionInterests: z.array(z.string()).default([]),
  howDidYouHear: z.string().trim().max(120).optional(),
  consentGiven: z.literal(true, {
    error: "You must consent to the privacy policy to continue.",
  }),
});

export const conferenceStep2Schema = z.object({
  interestedIn: z
    .array(z.string())
    .min(1, "Select at least one registration interest."),
  billingAddress: z.string().trim().max(300).optional(),
  paymentMethod: z.string().trim().min(1, "Select a payment method."),
  currency: z.enum(["INR", "USD"]),
  participantCount: z.coerce.number().int().min(1).max(10),
  feeCategoryId: z.string().min(1, "Select a fee category."),
  accommodationOptionId: z.string().optional().nullable(),
  termsAccepted: z.literal(true, {
    error: "You must agree to the Terms & Conditions.",
  }),
  turnstileToken: z.string().optional(),
});

export const conferenceRegistrationSchema = conferenceStep1Schema.merge(
  conferenceStep2Schema
);

export type GesRegistrationInput = z.infer<typeof gesRegistrationSchema>;
export type ConferenceStep1Input = z.infer<typeof conferenceStep1Schema>;
export type ConferenceStep2Input = z.infer<typeof conferenceStep2Schema>;
export type ConferenceRegistrationInput = z.infer<typeof conferenceRegistrationSchema>;
