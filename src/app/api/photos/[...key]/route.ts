import path from "path";
import fs from "fs";
import { NextResponse } from "next/server";

const UPLOADS = path.join(process.cwd(), "public", "uploads");
const TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ key: string[] }> }
) {
  const { key } = await params;
  const rel = (key ?? []).join("/");
  if (!/^[\w.\-/]+$/.test(rel)) return NextResponse.json({ error: "bad" }, { status: 400 });

  const file = path.resolve(UPLOADS, rel);
  if (!file.startsWith(path.resolve(UPLOADS)))
    return NextResponse.json({ error: "bad" }, { status: 400 });

  if (!fs.existsSync(file)) return new NextResponse("not found", { status: 404 });
  const type = TYPES[path.extname(file).toLowerCase()];
  if (!type) return new NextResponse("unsupported", { status: 404 });

  const buf = await fs.promises.readFile(file);
  return new NextResponse(buf, {
    headers: {
      "Content-Type": type,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
