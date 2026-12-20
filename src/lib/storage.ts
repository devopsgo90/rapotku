import path from "path";
import fs from "fs";
import { del, put } from "@vercel/blob";

const MAX_BYTES = 2 * 1024 * 1024;
const ALLOWED: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

/**
 * Simpan foto murid.
 * - Jika BLOB_READ_WRITE_TOKEN ada (produksi/Vercel) -> Vercel Blob, return URL remote.
 * - Tidak ada token (dev lokal) -> tulis ke public/uploads, return path lokal.
 */
export async function saveStudentPhoto(
  studentId: string,
  file: File
): Promise<string> {
  if (!file || typeof (file as { arrayBuffer?: unknown }).arrayBuffer !== "function")
    throw new Error("File foto tidak dikirim.");
  // Jangan percaya file.size — di dev (Turbopack) bisa melapor 0 walau isinya ada.
  const buf = Buffer.from(await file.arrayBuffer());
  if (buf.length === 0) throw new Error("File foto kosong.");
  if (buf.length > MAX_BYTES) throw new Error("Ukuran foto maksimal 2 MB.");
  const ext = ALLOWED[file.type];
  if (!ext)
    throw new Error("Format foto harus JPEG, PNG, atau WebP.");

  const key = `students/${studentId}-${Date.now()}.${ext}`;

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(key, buf, {
      access: "public",
      addRandomSuffix: false,
    });
    return blob.url;
  }

  const dest = path.join(process.cwd(), "public", "uploads", key);
  await fs.promises.mkdir(path.dirname(dest), { recursive: true });
  await fs.promises.writeFile(dest, buf);
  // Dilayani lewat route handler (public/ saat build saja yang di-serve `next start`)
  return `/api/photos/${key}`;
}

/** Best-effort hapus foto lama (hanya file lokal & blob milik kita). */
export async function removeStudentPhoto(url?: string | null): Promise<void> {
  if (!url) return;
  try {
    if (url.startsWith("/api/photos/")) {
      const rel = url.replace(/^\/api\/photos\//, "");
      const file = path.join(process.cwd(), "public", "uploads", rel);
      if (file.startsWith(path.join(process.cwd(), "public", "uploads")))
        await fs.promises.rm(file, { force: true });
    } else if (url.startsWith("https://")) {
      await del(url);
    }
  } catch {
    /* biarkan — foto yatim tidak mengganggu fungsi */
  }
}
