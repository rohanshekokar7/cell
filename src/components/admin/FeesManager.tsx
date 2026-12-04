"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input, Label, Select } from "@/components/ui/input";

interface FeeCategoryRow {
  id: string;
  slug: string;
  name: string;
  description: string;
  earlyBirdInr: number;
  regularInr: number;
  earlyBirdUsd: number;
  regularUsd: number;
  active: boolean;
}

interface AccommodationRow {
  id: string;
  slug: string;
  name: string;
  priceInr: number;
  priceUsd: number;
  active: boolean;
}

export function FeesManager({
  eventFlags,
  feeCategories,
  accommodations,
}: {
  eventFlags: {
    earlyBirdDeadlineIso: string;
    defaultCurrency: string;
    supportedCurrencies: string[];
    accommodationEnabled: boolean;
    gesPaymentEnabled: boolean;
  };
  feeCategories: FeeCategoryRow[];
  accommodations: AccommodationRow[];
}) {
  const router = useRouter();
  const [msg, setMsg] = React.useState<string | null>(null);
  const [flags, setFlags] = React.useState(eventFlags);

  const saveFlags = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/fees", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        target: "eventFlags",
        earlyBirdDeadlineIso: flags.earlyBirdDeadlineIso || null,
        defaultCurrency: flags.defaultCurrency,
        supportedCurrencies: flags.supportedCurrencies,
        accommodationEnabled: flags.accommodationEnabled,
        gesPaymentEnabled: flags.gesPaymentEnabled,
      }),
    });
    if (res.ok) {
      setMsg("Saved fee & currency flags.");
      router.refresh();
    } else {
      setMsg("Failed saving flags.");
    }
  };

  return (
    <div className="space-y-6">
      {msg ? (
        <p role="status" className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-4 py-3 text-sm font-medium text-[var(--color-primary)]">
          {msg}
        </p>
      ) : null}

      <Card>
        <CardHeader>
          <h2 className="font-display text-xl font-bold text-[var(--color-primary)]">
            Early Bird, Currencies &amp; Feature Flags
          </h2>
        </CardHeader>
        <CardContent>
          <form onSubmit={saveFlags} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="eb-iso">Early Bird Deadline (leave blank for active)</Label>
              <Input
                id="eb-iso"
                type="datetime-local"
                value={flags.earlyBirdDeadlineIso}
                onChange={(e) => setFlags({ ...flags, earlyBirdDeadlineIso: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="def-curr">Default Currency</Label>
              <Select
                id="def-curr"
                value={flags.defaultCurrency}
                onChange={(e) => setFlags({ ...flags, defaultCurrency: e.target.value })}
              >
                <option value="INR">INR</option>
                <option value="USD">USD</option>
              </Select>
            </div>
            <label className="flex items-center gap-2 text-sm font-semibold">
              <input
                type="checkbox"
                checked={flags.accommodationEnabled}
                onChange={(e) => setFlags({ ...flags, accommodationEnabled: e.target.checked })}
              />
              Enable Accommodation Options (Conference Form)
            </label>
            <label className="flex items-center gap-2 text-sm font-semibold">
              <input
                type="checkbox"
                checked={flags.gesPaymentEnabled}
                onChange={(e) => setFlags({ ...flags, gesPaymentEnabled: e.target.checked })}
              />
              Require Payment for GES Registration
            </label>
            <div className="sm:col-span-2">
              <Button type="submit" variant="primary" size="sm">
                Save Fee Settings
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <h2 className="font-display text-xl font-bold text-[var(--color-primary)]">
          Conference Fee Categories
        </h2>
        {feeCategories.map((cat) => (
          <FeeCategoryEditor
            key={cat.id}
            cat={cat}
            onSaved={(m) => {
              setMsg(m);
              router.refresh();
            }}
          />
        ))}
      </div>

      <div className="space-y-4">
        <h2 className="font-display text-xl font-bold text-[var(--color-primary)]">
          Accommodation Options
        </h2>
        {accommodations.map((acc) => (
          <AccommodationEditor
            key={acc.id}
            acc={acc}
            onSaved={(m) => {
              setMsg(m);
              router.refresh();
            }}
          />
        ))}
      </div>
    </div>
  );
}

function FeeCategoryEditor({
  cat,
  onSaved,
}: {
  cat: FeeCategoryRow;
  onSaved: (m: string) => void;
}) {
  const [state, setState] = React.useState(cat);
  const save = async () => {
    const res = await fetch("/api/admin/fees", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(state),
    });
    if (res.ok) onSaved(`Saved ${state.name}.`);
  };
  return (
    <Card>
      <CardContent className="pt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="sm:col-span-2">
          <Label htmlFor={`fn-${cat.id}`}>Category Name</Label>
          <Input id={`fn-${cat.id}`} value={state.name} onChange={(e) => setState({ ...state, name: e.target.value })} />
        </div>
        <div className="flex items-end">
          <label className="flex items-center gap-2 text-sm font-semibold pb-2">
            <input type="checkbox" checked={state.active} onChange={(e) => setState({ ...state, active: e.target.checked })} />
            Active
          </label>
        </div>
        <div>
          <Label htmlFor={`fei-${cat.id}`}>Early Bird INR</Label>
          <Input id={`fei-${cat.id}`} type="number" value={state.earlyBirdInr} onChange={(e) => setState({ ...state, earlyBirdInr: Number(e.target.value) })} />
        </div>
        <div>
          <Label htmlFor={`fri-${cat.id}`}>Regular INR</Label>
          <Input id={`fri-${cat.id}`} type="number" value={state.regularInr} onChange={(e) => setState({ ...state, regularInr: Number(e.target.value) })} />
        </div>
        <div>
          <Label htmlFor={`feu-${cat.id}`}>Early Bird USD</Label>
          <Input id={`feu-${cat.id}`} type="number" value={state.earlyBirdUsd} onChange={(e) => setState({ ...state, earlyBirdUsd: Number(e.target.value) })} />
        </div>
        <div>
          <Label htmlFor={`fru-${cat.id}`}>Regular USD</Label>
          <Input id={`fru-${cat.id}`} type="number" value={state.regularUsd} onChange={(e) => setState({ ...state, regularUsd: Number(e.target.value) })} />
        </div>
        <div className="sm:col-span-2 flex items-end justify-end">
          <Button type="button" size="sm" variant="primary" onClick={save}>
            Save Tier
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function AccommodationEditor({
  acc,
  onSaved,
}: {
  acc: AccommodationRow;
  onSaved: (m: string) => void;
}) {
  const [state, setState] = React.useState(acc);
  const save = async () => {
    const res = await fetch("/api/admin/fees", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ target: "accommodation", ...state }),
    });
    if (res.ok) onSaved(`Saved ${state.name}.`);
  };
  return (
    <Card>
      <CardContent className="pt-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
        <div className="sm:col-span-2">
          <Label htmlFor={`an-${acc.id}`}>Option Name</Label>
          <Input id={`an-${acc.id}`} value={state.name} onChange={(e) => setState({ ...state, name: e.target.value })} />
        </div>
        <div>
          <Label htmlFor={`ai-${acc.id}`}>Price INR</Label>
          <Input id={`ai-${acc.id}`} type="number" value={state.priceInr} onChange={(e) => setState({ ...state, priceInr: Number(e.target.value) })} />
        </div>
        <div>
          <Label htmlFor={`au-${acc.id}`}>Price USD</Label>
          <Input id={`au-${acc.id}`} type="number" value={state.priceUsd} onChange={(e) => setState({ ...state, priceUsd: Number(e.target.value) })} />
        </div>
        <div className="sm:col-span-4 flex items-center justify-between">
          <label className="flex items-center gap-2 text-xs font-semibold">
            <input type="checkbox" checked={state.active} onChange={(e) => setState({ ...state, active: e.target.checked })} />
            Active
          </label>
          <Button type="button" size="sm" variant="primary" onClick={save}>
            Save Option
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
