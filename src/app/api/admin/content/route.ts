import { isAdmin } from "@/lib/auth";
import { readContent, saveContent } from "@/lib/store";

// Top-level keys the site cannot render without. Everything else (caseStudies, blog, …) is optional.
const REQUIRED = ["profile", "sections", "projects", "chatbot", "themes"];
const MAX_BYTES = 2 * 1024 * 1024;

const fail = (error: string, status = 400) => Response.json({ error }, { status });

export async function GET() {
  if (!(await isAdmin())) return fail("Unauthorized", 401);
  try {
    return Response.json(await readContent());
  } catch (err) {
    return fail(`Could not read content: ${(err as Error).message}`, 500);
  }
}

export async function PUT(request: Request) {
  if (!(await isAdmin())) return fail("Unauthorized", 401);

  const declared = Number(request.headers.get("content-length") || 0);
  if (declared > MAX_BYTES) return fail("Content is over 2 MB. Move large text or images out of site.json.", 413);
  const text = await request.text().catch(() => "");
  if (Buffer.byteLength(text, "utf8") > MAX_BYTES) return fail("Content is over 2 MB. Move large text or images out of site.json.", 413);
  if (!text.trim()) return fail("Request body is empty.");

  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch (err) {
    return fail(`Body is not valid JSON: ${(err as Error).message}`);
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) return fail("Content must be a JSON object.");
  const doc = data as Record<string, unknown>;
  const missing = REQUIRED.filter((k) => !(k in doc));
  if (missing.length) return fail(`Content is missing required sections: ${missing.join(", ")}.`);
  if (!doc.profile || typeof doc.profile !== "object" || Array.isArray(doc.profile)) return fail("profile must be an object.");
  for (const k of ["sections", "projects", "themes"]) {
    if (!Array.isArray(doc[k])) return fail(`${k} must be a list.`);
  }
  if (!(doc.themes as unknown[]).length) return fail("Keep at least one colour theme.");

  try {
    return Response.json(await saveContent(doc));
  } catch (err) {
    return fail((err as Error).message, 500);
  }
}
