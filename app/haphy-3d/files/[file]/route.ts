import { NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";
import { HAPHY_FILES } from "../manifest";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ file: string }> },
) {
  const { file } = await context.params;
  const relative = HAPHY_FILES[file];
  if (!relative) return NextResponse.json({ error: "Unknown file" }, { status: 404 });
  const absolute = path.join(process.cwd(), relative);
  if (!fs.existsSync(absolute)) return NextResponse.json({ error: "Not ready" }, { status: 404 });
  const bytes = fs.readFileSync(absolute);
  return new NextResponse(bytes, {
    headers: {
      "Content-Type": "model/gltf-binary",
      "Cache-Control": "no-store",
    },
  });
}
