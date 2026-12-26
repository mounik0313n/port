import { isAdmin } from "@/lib/auth";
import { saveUpload } from "@/lib/store";

const MAX = 4 * 1024 * 1024; // Vercel caps request bodies at ~4.5 MB
const ALLOWED = /\.(png|jpe?g|webp|gif|svg|avif|ico|pdf)$/i;

export async function POST(request: Request) {
  if (!(await isAdmin())) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const form = await request.formData().catch(() => null);
  if (!form) return Response.json({ error: "Send the file as multipart form data." }, { status: 400 });
  const file = form.get("file");
  if (!(file instanceof File)) return Response.json({ error: "No file was sent." }, { status: 400 });
  if (!ALLOWED.test(file.name)) return Response.json({ error: "Use an image (PNG, JPG, WebP, GIF, SVG, AVIF, ICO) or a PDF." }, { status: 400 });
  if (file.size > MAX) return Response.json({ error: "File is over 4 MB." }, { status: 400 });
  try {
    const saved = await saveUpload(file.name, Buffer.from(await file.arrayBuffer()));
    return Response.json(saved);
  } catch (err) {
    return Response.json({ error: (err as Error).message }, { status: 500 });
  }
}
