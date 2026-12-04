"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { EventConfigData } from "@/lib/event-config";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";

export function ContentManager({ event }: { event: EventConfigData }) {
  const router = useRouter();
  const [saving, setSaving] = React.useState(false);
  const [message, setMessage] = React.useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [form, setForm] = React.useState({
    gesName: event.gesName,
    conferenceName: event.conferenceName,
    tagline: event.tagline,
    gesDatesText: event.gesDatesText,
    conferenceDatesText: event.conferenceDatesText,
    venue: event.venue,
    cityCountry: event.cityCountry,
    timezone: event.timezone,
    brochureUrl: event.brochureUrl,
    contactEmail: event.contactEmail,
    contactPhone: event.contactPhone,
    contactAddress: event.contactAddress,
    aboutGesTitle: event.aboutGesTitle,
    aboutGesText: event.aboutGesText,
    aboutGesImage: event.aboutGesImage,
    aboutConfTitle: event.aboutConfTitle,
    aboutConfText: event.aboutConfText,
    aboutConfImage: event.aboutConfImage,
    conferenceScopeText: event.conferenceScopeText,
    whoShouldAttendImage: event.whoShouldAttendImage,
    footerAbout: event.footerAbout,
    dataRetentionNote: event.dataRetentionNote,
    maxAbstractWords: event.maxAbstractWords,
    maxFileSizeMb: event.maxFileSizeMb,
    gesPaymentEnabled: event.gesPaymentEnabled,
    accommodationEnabled: event.accommodationEnabled,
    socialLinksJson: JSON.stringify(event.socialLinks, null, 2),
    conferenceFactBlockJson: JSON.stringify(event.conferenceFactBlock, null, 2),
    conferenceCountersJson: JSON.stringify(event.conferenceCounters, null, 2),
    whoShouldAttendItemsText: event.whoShouldAttendItems.join("\n"),
    benefitsJson: JSON.stringify(event.benefits, null, 2),
    partnerLogosJson: JSON.stringify(event.partnerLogos, null, 2),
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: "err", text: data.error || "Failed to save." });
      } else {
        setMessage({ type: "ok", text: "Event configuration saved and public pages revalidated." });
        router.refresh();
      }
    } catch {
      setMessage({ type: "err", text: "Network error while saving." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {message ? (
        <div
          role="status"
          className={
            message.type === "ok"
              ? "rounded-[var(--radius-md)] border border-[#a7f3d0] bg-[var(--color-success-bg)] p-3.5 text-sm font-medium text-[var(--color-success-ink)]"
              : "rounded-[var(--radius-md)] border border-[#fecaca] bg-[var(--color-danger-bg)] p-3.5 text-sm font-medium text-[var(--color-danger-ink)]"
          }
        >
          {message.text}
        </div>
      ) : null}

      <Card>
        <CardHeader>
          <h2 className="font-display text-xl font-bold text-[var(--color-primary)]">
            Core Event &amp; Hero Settings
          </h2>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="gesName" required>GES Event Name</Label>
            <Input id="gesName" value={form.gesName} onChange={(e) => setForm({ ...form, gesName: e.target.value })} />
          </div>
          <div>
            <Label htmlFor="conferenceName" required>Conference Name</Label>
            <Input id="conferenceName" value={form.conferenceName} onChange={(e) => setForm({ ...form, conferenceName: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="tagline" required>Hero Theme / Tagline</Label>
            <Input id="tagline" value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} />
          </div>
          <div>
            <Label htmlFor="gesDatesText" required>GES Dates Display</Label>
            <Input id="gesDatesText" value={form.gesDatesText} onChange={(e) => setForm({ ...form, gesDatesText: e.target.value })} />
          </div>
          <div>
            <Label htmlFor="conferenceDatesText" required>Conference Dates Display</Label>
            <Input id="conferenceDatesText" value={form.conferenceDatesText} onChange={(e) => setForm({ ...form, conferenceDatesText: e.target.value })} />
          </div>
          <div>
            <Label htmlFor="venue" required>Venue</Label>
            <Input id="venue" value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} />
          </div>
          <div>
            <Label htmlFor="cityCountry" required>City, Country</Label>
            <Input id="cityCountry" value={form.cityCountry} onChange={(e) => setForm({ ...form, cityCountry: e.target.value })} />
          </div>
          <div>
            <Label htmlFor="timezone" required>Timezone</Label>
            <Input id="timezone" value={form.timezone} onChange={(e) => setForm({ ...form, timezone: e.target.value })} />
          </div>
          <div>
            <Label htmlFor="brochureUrl" required>Brochure PDF URL</Label>
            <Input id="brochureUrl" value={form.brochureUrl} onChange={(e) => setForm({ ...form, brochureUrl: e.target.value })} />
          </div>
          <div>
            <Label htmlFor="maxAbstractWords" required>Max Abstract Words</Label>
            <Input id="maxAbstractWords" type="number" value={form.maxAbstractWords} onChange={(e) => setForm({ ...form, maxAbstractWords: Number(e.target.value) })} />
          </div>
          <div>
            <Label htmlFor="maxFileSizeMb" required>Max Submission File Size (MB)</Label>
            <Input id="maxFileSizeMb" type="number" value={form.maxFileSizeMb} onChange={(e) => setForm({ ...form, maxFileSizeMb: Number(e.target.value) })} />
          </div>
          <label className="flex items-center gap-2.5 text-sm font-semibold text-[var(--color-ink)] pt-2">
            <input
              type="checkbox"
              checked={form.gesPaymentEnabled}
              onChange={(e) => setForm({ ...form, gesPaymentEnabled: e.target.checked })}
              className="h-4 w-4"
            />
            Require payment for GES Registration
          </label>
          <label className="flex items-center gap-2.5 text-sm font-semibold text-[var(--color-ink)] pt-2">
            <input
              type="checkbox"
              checked={form.accommodationEnabled}
              onChange={(e) => setForm({ ...form, accommodationEnabled: e.target.checked })}
              className="h-4 w-4"
            />
            Enable Accommodation options in Conference form
          </label>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="font-display text-xl font-bold text-[var(--color-primary)]">
            About Blocks &amp; Conference Scope
          </h2>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="aboutGesTitle" required>About GES Heading</Label>
              <Input id="aboutGesTitle" value={form.aboutGesTitle} onChange={(e) => setForm({ ...form, aboutGesTitle: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="aboutGesImage" required>About GES Image URL</Label>
              <Input id="aboutGesImage" value={form.aboutGesImage} onChange={(e) => setForm({ ...form, aboutGesImage: e.target.value })} />
            </div>
          </div>
          <div>
            <Label htmlFor="aboutGesText" required>About GES Copy (80–120 words)</Label>
            <Textarea id="aboutGesText" rows={4} value={form.aboutGesText} onChange={(e) => setForm({ ...form, aboutGesText: e.target.value })} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="aboutConfTitle" required>About Conference Heading</Label>
              <Input id="aboutConfTitle" value={form.aboutConfTitle} onChange={(e) => setForm({ ...form, aboutConfTitle: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="aboutConfImage" required>About Conference Image URL</Label>
              <Input id="aboutConfImage" value={form.aboutConfImage} onChange={(e) => setForm({ ...form, aboutConfImage: e.target.value })} />
            </div>
          </div>
          <div>
            <Label htmlFor="aboutConfText" required>About Conference Copy (80–120 words)</Label>
            <Textarea id="aboutConfText" rows={4} value={form.aboutConfText} onChange={(e) => setForm({ ...form, aboutConfText: e.target.value })} />
          </div>
          <div>
            <Label htmlFor="conferenceScopeText" required>Conference Scope Paragraph</Label>
            <Textarea id="conferenceScopeText" rows={3} value={form.conferenceScopeText} onChange={(e) => setForm({ ...form, conferenceScopeText: e.target.value })} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="font-display text-xl font-bold text-[var(--color-primary)]">
            Audience, Benefits, Counters &amp; Footer
          </h2>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="whoShouldAttendItemsText" required>
              Who Should Attend Checklist (one bullet per line)
            </Label>
            <Textarea
              id="whoShouldAttendItemsText"
              rows={5}
              value={form.whoShouldAttendItemsText}
              onChange={(e) => setForm({ ...form, whoShouldAttendItemsText: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="conferenceFactBlockJson">Conference Fact Block (JSON)</Label>
              <Textarea id="conferenceFactBlockJson" rows={6} className="font-mono text-xs" value={form.conferenceFactBlockJson} onChange={(e) => setForm({ ...form, conferenceFactBlockJson: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="conferenceCountersJson">Conference Counters (JSON)</Label>
              <Textarea id="conferenceCountersJson" rows={6} className="font-mono text-xs" value={form.conferenceCountersJson} onChange={(e) => setForm({ ...form, conferenceCountersJson: e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="benefitsJson">Benefits Cards (JSON)</Label>
              <Textarea id="benefitsJson" rows={7} className="font-mono text-xs" value={form.benefitsJson} onChange={(e) => setForm({ ...form, benefitsJson: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="partnerLogosJson">Partner Logos (JSON)</Label>
              <Textarea id="partnerLogosJson" rows={7} className="font-mono text-xs" value={form.partnerLogosJson} onChange={(e) => setForm({ ...form, partnerLogosJson: e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="contactEmail" required>Contact Email</Label>
              <Input id="contactEmail" value={form.contactEmail} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="contactPhone" required>Contact Phone</Label>
              <Input id="contactPhone" value={form.contactPhone} onChange={(e) => setForm({ ...form, contactPhone: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="contactAddress" required>Contact Address</Label>
              <Input id="contactAddress" value={form.contactAddress} onChange={(e) => setForm({ ...form, contactAddress: e.target.value })} />
            </div>
          </div>
          <div>
            <Label htmlFor="socialLinksJson">Social Links (JSON)</Label>
            <Textarea id="socialLinksJson" rows={4} className="font-mono text-xs" value={form.socialLinksJson} onChange={(e) => setForm({ ...form, socialLinksJson: e.target.value })} />
          </div>
          <div>
            <Label htmlFor="footerAbout" required>Footer About Text</Label>
            <Textarea id="footerAbout" rows={2} value={form.footerAbout} onChange={(e) => setForm({ ...form, footerAbout: e.target.value })} />
          </div>
          <div>
            <Label htmlFor="dataRetentionNote" required>Data Retention Note</Label>
            <Textarea id="dataRetentionNote" rows={2} value={form.dataRetentionNote} onChange={(e) => setForm({ ...form, dataRetentionNote: e.target.value })} />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" variant="primary" size="lg" disabled={saving}>
          {saving ? "Saving..." : "Save Event Configuration"}
        </Button>
      </div>
    </form>
  );
}
