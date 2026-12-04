import { EventConfigData, ImportantDateItem } from "@/lib/event-config";

function escapePdfText(text: string): string {
  return text
    .replace(/[^\x20-\x7E]/g, "-")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function wrapText(text: string, maxChars: number): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += ` ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function buildBrochurePdf(
  event: EventConfigData,
  dates: ImportantDateItem[]
): Buffer {
  const ops: string[] = [];
  let y = 760;

  const pushLine = (text: string, fontSize: number, bold = false, spacing = 18) => {
    if (y < 60) return;
    const fontRef = bold ? "/F2" : "/F1";
    ops.push(`BT ${fontRef} ${fontSize} Tf 54 ${y} Td (${escapePdfText(text)}) Tj ET`);
    y -= spacing;
  };

  pushLine(event.gesName, 18, true, 24);
  pushLine(`Companion Event: ${event.conferenceName}`, 13, true, 20);
  pushLine(event.tagline, 10, false, 24);

  pushLine("EVENT OVERVIEW", 12, true, 18);
  pushLine(`Summit Dates: ${event.gesDatesText} | Timezone: ${event.timezone}`, 10, false, 15);
  pushLine(`Conference Dates: ${event.conferenceDatesText}`, 10, false, 15);
  pushLine(`Venue: ${event.venue} (${event.cityCountry})`, 10, false, 22);

  pushLine("KEY DATES & MILESTONES", 12, true, 18);
  for (const item of dates.slice(0, 8)) {
    pushLine(`- ${item.label}: ${item.displayDate} (${item.status})`, 10, false, 15);
  }
  y -= 8;

  pushLine("ABOUT THE SUMMIT", 12, true, 18);
  for (const line of wrapText(event.aboutGesText, 84).slice(0, 6)) {
    pushLine(line, 10, false, 14);
  }
  y -= 8;

  pushLine("ABOUT THE RESEARCH CONFERENCE", 12, true, 18);
  for (const line of wrapText(event.conferenceScopeText, 84).slice(0, 5)) {
    pushLine(line, 10, false, 14);
  }
  y -= 8;

  pushLine("CONTACT SECRETARIAT", 12, true, 18);
  pushLine(`Email: ${event.contactEmail} | Phone: ${event.contactPhone}`, 10, false, 15);
  pushLine(`Address: ${event.contactAddress}`, 10, false, 18);
  pushLine(
    "Note: Placeholder dates ([TBD]) and sample details are editable via the Admin Console.",
    9,
    false,
    14
  );

  const streamContent = ops.join("\n");
  const objects: string[] = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
    "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n",
    "4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
    "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n",
    `6 0 obj\n<< /Length ${Buffer.byteLength(streamContent, "utf8")} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, "utf8"));
    pdf += obj;
  }

  const xrefOffset = Buffer.byteLength(pdf, "utf8");
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return Buffer.from(pdf, "utf8");
}
