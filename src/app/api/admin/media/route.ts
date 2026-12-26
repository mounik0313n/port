import { isAdmin } from "@/lib/auth";
import { listMedia } from "@/lib/store";

// Admin-only list of every image / PDF under public/media and public/uploads.
export async function GET() {
  if (!(await isAdmin())) return Response.json({ error: "Unauthorized" }, { status: 401 });
  try {
    return Response.json({ files: await listMedia() });
  } catch {
    return Response.json({ files: [] });
  }
}
