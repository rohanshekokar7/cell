import { NextResponse } from "next/server";
import { getEventConfig } from "@/lib/event-config";
import { buildPaperTemplateDocx } from "@/lib/docx-template";

export const dynamic = "force-dynamic";

export async function GET() {
  const event = await getEventConfig();
  const docx = buildPaperTemplateDocx(event.conferenceName);

  return new NextResponse(new Uint8Array(docx), {
    status: 200,
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "Content-Disposition": 'attachment; filename="GES-2027-Paper-Template.docx"',
      "Cache-Control": "no-store",
    },
  });
}
