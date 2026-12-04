import { NextRequest, NextResponse } from "next/server";
import { getEventConfig } from "@/lib/event-config";
import { getAdminActor } from "@/lib/admin-auth";
import { storeUploadedFile } from "@/lib/storage";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const kind = (formData.get("kind") as string) === "document" ? "document" : "image";
    const folder = ((formData.get("folder") as string) || "general").trim();

    if (kind === "image") {
      const admin = await getAdminActor();
      if (!admin) {
        return NextResponse.json({ error: "Admin authorization required." }, { status: 403 });
      }
    }

    const event = await getEventConfig();
    const maxMb = kind === "image" ? 5 : event.maxFileSizeMb;
    const files = formData.getAll("file").filter((f): f is File => f instanceof File);

    if (files.length === 0) {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }

    const results = [];
    for (const file of files) {
      const saved = await storeUploadedFile(file, kind, folder, maxMb);
      results.push(saved);
    }

    return NextResponse.json(
      results.length === 1 ? { file: results[0], files: results } : { files: results },
      { status: 201 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Upload failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
