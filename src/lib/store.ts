import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";

// Where admin edits go. With GITHUB_TOKEN set (on Vercel) every save is a commit
// to the repo, which triggers a redeploy. Without it (local dev) files are
// written straight to disk.

const CONTENT_PATH = "content/site.json";
const repo = () => process.env.GITHUB_REPO || "mounik0313n/port";
const branch = () => process.env.GITHUB_BRANCH || process.env.VERCEL_GIT_COMMIT_REF || "main";
const githubMode = () => Boolean(process.env.GITHUB_TOKEN);

async function gh(pathname: string, init?: RequestInit) {
  const res = await fetch(`https://api.github.com/repos/${repo()}/contents/${pathname}`, {
    ...init,
    cache: "no-store",
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
  });
  return res;
}

async function currentSha(pathname: string) {
  const res = await gh(`${pathname}?ref=${encodeURIComponent(branch())}`);
  if (res.status === 404) return undefined;
  if (!res.ok) throw new Error(`GitHub read failed (${res.status})`);
  return ((await res.json()) as { sha: string }).sha;
}

async function commitFile(pathname: string, base64: string, message: string) {
  const sha = await currentSha(pathname);
  const res = await gh(pathname, {
    method: "PUT",
    body: JSON.stringify({ message, content: base64, branch: branch(), sha }),
  });
  if (!res.ok) throw new Error(`GitHub commit failed (${res.status}): ${await res.text()}`);
  const data = (await res.json()) as { commit: { html_url: string } };
  return data.commit.html_url;
}

export async function readContent(): Promise<unknown> {
  if (githubMode()) {
    const res = await gh(`${CONTENT_PATH}?ref=${encodeURIComponent(branch())}`, {
      headers: { Accept: "application/vnd.github.raw+json" },
    });
    if (res.ok) return JSON.parse(await res.text());
  }
  return JSON.parse(await fs.readFile(path.join(process.cwd(), CONTENT_PATH), "utf8"));
}

export async function saveContent(data: unknown) {
  const json = JSON.stringify(data, null, 2) + "\n";
  if (githubMode()) {
    const url = await commitFile(CONTENT_PATH, Buffer.from(json).toString("base64"), "content: update from admin panel");
    return { mode: "github" as const, url };
  }
  await fs.writeFile(path.join(process.cwd(), CONTENT_PATH), json, "utf8");
  return { mode: "local" as const };
}

// ── Admin password file (salted, peppered hash only; see lib/auth.ts) ────────
const AUTH_PATH = "content/admin-auth.json";
export type AuthFile = { v: 1; kid: string; salt: string; hash: string; changedAt: string };
let authCache: { at: number; file: AuthFile | null } | null = null;

const validAuth = (x: unknown): x is AuthFile =>
  !!x && typeof x === "object" && /^[0-9a-f]{32}$/.test((x as AuthFile).salt) && /^[0-9a-f]{64}$/.test((x as AuthFile).hash);

/** The stored admin password, or null when none was set. In GitHub mode it is read from the repo,
 *  so a change applies at once instead of after the redeploy. Throws if GitHub can't be read. */
export async function readAuthFile(): Promise<AuthFile | null> {
  if (authCache && Date.now() - authCache.at < 10_000) return authCache.file;
  let file: AuthFile | null = null;
  if (githubMode()) {
    const res = await gh(`${AUTH_PATH}?ref=${encodeURIComponent(branch())}`, { headers: { Accept: "application/vnd.github.raw+json" } });
    if (res.ok) {
      const data = JSON.parse(await res.text());
      file = validAuth(data) ? data : null;
    } else if (res.status !== 404) {
      throw new Error(`Could not check the admin password (GitHub ${res.status}). Try again.`);
    }
  } else {
    const text = await fs.readFile(path.join(process.cwd(), AUTH_PATH), "utf8").catch(() => "");
    const data = text ? JSON.parse(text) : null;
    file = validAuth(data) ? data : null;
  }
  authCache = { at: Date.now(), file };
  return file;
}

export async function writeAuthFile(file: AuthFile) {
  const json = JSON.stringify(file, null, 2) + "\n";
  authCache = { at: Date.now(), file };
  if (githubMode()) {
    const url = await commitFile(AUTH_PATH, Buffer.from(json).toString("base64"), "security: change admin password");
    return { mode: "github" as const, url };
  }
  await fs.writeFile(path.join(process.cwd(), AUTH_PATH), json, "utf8");
  return { mode: "local" as const };
}

export type MediaFile = { url: string; preview: string; size?: number };

const MEDIA_DIRS = ["public/media", "public/uploads"];
const MEDIA_EXT = /\.(png|jpe?g|webp|gif|svg|avif|ico|pdf)$/i;

async function walk(dir: string, out: MediaFile[]) {
  let entries: import("node:fs").Dirent[];
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch {
    return; // folder missing (e.g. no uploads yet, or not bundled on Vercel)
  }
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) await walk(full, out);
    else if (MEDIA_EXT.test(e.name)) {
      const rel = path.relative(path.join(/*turbopackIgnore: true*/ process.cwd(), "public"), full).split(path.sep).join("/");
      const size = await fs.stat(full).then((s) => s.size).catch(() => undefined);
      out.push({ url: `/${rel}`, preview: `/${rel}`, size });
    }
  }
}

async function githubMedia(): Promise<MediaFile[]> {
  const res = await fetch(`https://api.github.com/repos/${repo()}/git/trees/${encodeURIComponent(branch())}?recursive=1`, {
    cache: "no-store",
    headers: { Accept: "application/vnd.github+json", Authorization: `Bearer ${process.env.GITHUB_TOKEN}` },
  });
  if (!res.ok) return [];
  const data = (await res.json()) as { tree?: { path: string; type: string; size?: number }[] };
  return (data.tree || [])
    .filter((t) => t.type === "blob" && MEDIA_DIRS.some((d) => t.path.startsWith(`${d}/`)) && MEDIA_EXT.test(t.path))
    .map((t) => ({
      url: "/" + t.path.replace(/^public\//, ""),
      preview: `https://raw.githubusercontent.com/${repo()}/${branch()}/${t.path}`,
      size: t.size,
    }));
}

// Lists images and PDFs under public/media and public/uploads as site URLs.
// Files in the current deployment preview from the site itself; in GitHub mode,
// files committed since the last deploy preview from the repo.
export async function listMedia(): Promise<MediaFile[]> {
  const local: MediaFile[] = [];
  // turbopackIgnore: scanning folders by name would make Vercel bundle the whole project into the
  // server function. On Vercel the media list comes from GitHub (below); this scan is for local dev.
  for (const d of MEDIA_DIRS) await walk(path.join(/*turbopackIgnore: true*/ process.cwd(), d), local);
  const byUrl = new Map(local.map((f) => [f.url, f]));
  if (githubMode()) {
    try {
      for (const f of await githubMedia()) if (!byUrl.has(f.url)) byUrl.set(f.url, f);
    } catch {
      // GitHub unreachable: the deployed files are still listed
    }
  }
  // Newest uploads first, then the curated media library alphabetically.
  return [...byUrl.values()].sort((a, b) => {
    const ua = a.url.startsWith("/uploads/") ? 0 : 1;
    const ub = b.url.startsWith("/uploads/") ? 0 : 1;
    return ua - ub || (ua === 0 ? b.url.localeCompare(a.url) : a.url.localeCompare(b.url));
  });
}

export async function saveUpload(fileName: string, bytes: Buffer) {
  const clean = fileName.toLowerCase().replace(/[^a-z0-9.\-]+/g, "-").replace(/-+/g, "-");
  const rel = `public/uploads/${Date.now()}-${clean}`;
  if (githubMode()) {
    await commitFile(rel, bytes.toString("base64"), `upload: ${clean}`);
  } else {
    await fs.mkdir(path.join(/*turbopackIgnore: true*/ process.cwd(), "public/uploads"), { recursive: true });
    await fs.writeFile(path.join(/*turbopackIgnore: true*/ process.cwd(), rel), bytes);
  }
  const url = "/" + rel.replace(/^public\//, "");
  // Until Vercel redeploys, a fresh upload only exists in the repo; give the admin a preview URL from there.
  const preview = githubMode() ? `https://raw.githubusercontent.com/${repo()}/${branch()}/${rel}` : url;
  return { url, preview };
}
