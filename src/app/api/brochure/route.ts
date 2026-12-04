import { NextResponse } from "next/server";
import { getEventConfig, getImportantDates } from "@/lib/event-config";
import { buildBrochurePdf } from "@/lib/pdf-brochure";

export const dynamic = "force-dynamic";

export async function GET() {
  const [event, dates] = await Promise.all([getEventConfig(), getImportantDates()]);
  const pdf = buildBrochurePdf(event, dates);

  return new NextResponse(new Uint8Array(pdf), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'inline; filename="GES-2027-Brochure.pdf"',
      "Cache-Control": "no-store",
    },
  });
}
