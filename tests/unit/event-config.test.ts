import { describe, expect, it } from "vitest";
import { ImportantDateKind } from "@prisma/client";
import { areSubmissionsOpen, computeMilestoneStatus } from "@/lib/event-config";
import { countWords, csvEscape, formatCurrency, slugify } from "@/lib/utils";

describe("Event config & milestone helpers", () => {
  it("keeps [TBD] milestones open for CFP and deadlines when dates are null", () => {
    const dates = [
      { date: null, kind: ImportantDateKind.CFP_OPEN },
      { date: null, kind: ImportantDateKind.ABSTRACT_DEADLINE },
      { date: null, kind: ImportantDateKind.FULL_PAPER_DEADLINE },
      { date: null, kind: ImportantDateKind.CONFERENCE_DATES },
    ];

    expect(computeMilestoneStatus(dates[0], dates)).toBe("Open");
    expect(computeMilestoneStatus(dates[1], dates)).toBe("Open");
    expect(computeMilestoneStatus(dates[3], dates)).toBe("Upcoming");
    expect(areSubmissionsOpen(dates).open).toBe(true);
  });

  it("marks passed deadlines as Closed and closes submissions", () => {
    const past = new Date("2025-01-01T00:00:00Z");
    const future = new Date("2028-01-01T00:00:00Z");
    const dates = [
      { date: new Date("2024-11-01T00:00:00Z"), kind: ImportantDateKind.CFP_OPEN, label: "CFP", displayDate: "Nov 2024", targetRoute: "/submission" },
      { date: past, kind: ImportantDateKind.ABSTRACT_DEADLINE, label: "Abstract", displayDate: "Jan 2025", targetRoute: "/submission" },
      { date: past, kind: ImportantDateKind.FULL_PAPER_DEADLINE, label: "Full Paper", displayDate: "Jan 2025", targetRoute: "/submission" },
      { date: future, kind: ImportantDateKind.REGISTRATION_DEADLINE, label: "Final Reg", displayDate: "Jan 2028", targetRoute: "/register" },
    ];

    const now = new Date("2026-06-01T00:00:00Z");
    expect(computeMilestoneStatus(dates[1], dates, now)).toBe("Closed");
    expect(computeMilestoneStatus(dates[3], dates, now)).toBe("Open");

    const status = areSubmissionsOpen(dates, now);
    expect(status.open).toBe(false);
    expect(status.nextRelevant?.label).toBe("Final Reg");
  });
});

describe("Utility helpers", () => {
  it("counts words accurately", () => {
    expect(countWords("")).toBe(0);
    expect(countWords("   hello   world  from ges  ")).toBe(4);
  });

  it("escapes CSV cells safely", () => {
    expect(csvEscape('Hello, "GES"')).toBe('"Hello, ""GES"""');
    expect(csvEscape("simple")).toBe("simple");
  });

  it("formats INR currency and generates slugs", () => {
    expect(formatCurrency(4500, "INR")).toContain("4,500");
    expect(slugify("Deep-Tech Commercialization & IP!")).toBe(
      "deep-tech-commercialization-ip"
    );
  });
});
