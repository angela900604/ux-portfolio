import { NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";
import { HAPHY_FILES } from "./manifest";

export const dynamic = "force-dynamic";

export function GET() {
  const ready = Object.entries(HAPHY_FILES)
    .filter(([, relative]) => fs.existsSync(path.join(process.cwd(), relative)))
    .map(([name]) => name);
  return NextResponse.json({ ready });
}
