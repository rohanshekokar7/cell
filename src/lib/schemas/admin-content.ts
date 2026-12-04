import { z } from "zod";
import { ImportantDateKind, SessionKind, SpeakerTag } from "@prisma/client";

export const eventContentSchema = z.object({
  gesName: z.string().trim().min(2).max(160),
  conferenceName: z.string().trim().min(2).max(160),
  tagline: z.string().trim().min(2).max(280),
  gesDatesText: z.string().trim().min(1).max(120),
  conferenceDatesText: z.string().trim().min(1).max(120),
  venue: z.string().trim().min(1).max(200),
  cityCountry: z.string().trim().min(1).max(120),
  timezone: z.string().trim().min(2).max(80),
  brochureUrl: z.string().trim().min(1).max(300),
  contactEmail: z.string().trim().email(),
  contactPhone: z.string().trim().min(3).max(80),
  contactAddress: z.string().trim().min(3).max(240),
  aboutGesTitle: z.string().trim().min(2).max(160),
  aboutGesText: z.string().trim().min(20).max(2000),
  aboutGesImage: z.string().trim().min(1).max(300),
  aboutConfTitle: z.string().trim().min(2).max(160),
  aboutConfText: z.string().trim().min(20).max(2000),
  aboutConfImage: z.string().trim().min(1).max(300),
  conferenceScopeText: z.string().trim().min(20).max(2000),
  whoShouldAttendImage: z.string().trim().min(1).max(300),
  footerAbout: z.string().trim().min(10).max(600),
  dataRetentionNote: z.string().trim().min(10).max(600),
  maxAbstractWords: z.coerce.number().int().min(50).max(2000),
  maxFileSizeMb: z.coerce.number().int().min(1).max(50),
  gesPaymentEnabled: z.boolean(),
  accommodationEnabled: z.boolean(),
  socialLinksJson: z.string(),
  conferenceFactBlockJson: z.string(),
  conferenceCountersJson: z.string(),
  whoShouldAttendItemsText: z.string(),
  benefitsJson: z.string(),
  partnerLogosJson: z.string(),
});

export const importantDateSchema = z.object({
  id: z.string().optional(),
  slug: z.string().trim().min(2).max(100),
  label: z.string().trim().min(2).max(160),
  description: z.string().trim().max(400).optional().nullable(),
  dateIso: z.string().trim().optional().nullable(),
  displayDate: z.string().trim().min(1).max(80),
  targetRoute: z.string().trim().min(1).max(160),
  kind: z.nativeEnum(ImportantDateKind),
  showInDeadlineBar: z.boolean(),
  showOnTimeline: z.boolean(),
  sortOrder: z.coerce.number().int().min(0).max(999),
});

export const speakerSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().min(2).max(120),
  designation: z.string().trim().min(2).max(140),
  organisation: z.string().trim().min(2).max(140),
  bio: z.string().trim().min(10).max(2500),
  photoUrl: z.string().trim().min(1).max(300),
  roleTag: z.nativeEnum(SpeakerTag),
  sessionTitle: z.string().trim().max(220).optional().nullable(),
  sortOrder: z.coerce.number().int().min(0).max(999),
  featured: z.boolean(),
});

export const topicSchema = z.object({
  id: z.string().optional(),
  trackCode: z.string().trim().min(2).max(30),
  slug: z.string().trim().min(2).max(120),
  title: z.string().trim().min(3).max(180),
  description: z.string().trim().min(10).max(1000),
  featuredOnHome: z.boolean(),
  sortOrder: z.coerce.number().int().min(0).max(999),
});

export const sessionSchema = z.object({
  id: z.string().optional(),
  kind: z.nativeEnum(SessionKind),
  title: z.string().trim().min(3).max(200),
  description: z.string().trim().min(10).max(1500),
  dateText: z.string().trim().min(1).max(80),
  timeText: z.string().trim().min(1).max(80),
  room: z.string().trim().min(1).max(120),
  seatLimit: z.coerce.number().int().min(1).max(5000).optional().nullable(),
  sortOrder: z.coerce.number().int().min(0).max(999),
  speakerIds: z.array(z.string()).default([]),
});

export const galleryImageSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(2).max(160),
  caption: z.string().trim().max(300).optional().nullable(),
  imageUrl: z.string().trim().min(1).max(300),
  eventTag: z.string().trim().min(2).max(80),
  year: z.coerce.number().int().min(2000).max(2100),
  sortOrder: z.coerce.number().int().min(0).max(999),
});

export const policyPageSchema = z.object({
  slug: z.string().trim().min(2).max(60),
  title: z.string().trim().min(2).max(160),
  summary: z.string().trim().max(400).optional().nullable(),
  contentMarkdown: z.string().trim().min(10).max(25000),
  templateFileUrl: z.string().trim().max(300).optional().nullable(),
});
