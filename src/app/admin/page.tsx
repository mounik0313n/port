"use client";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Braces, Check, Download, ExternalLink, Eye, EyeOff, Loader2, LogOut, RefreshCw, RotateCcw, Save, Search, Upload, X, KeyRound } from "lucide-react";
import Field, { pretty } from "@/components/admin/Field";
import AnalyticsPanel from "@/components/admin/AnalyticsPanel";

/** Not a content key: the sidebar entry for the analytics dashboard. */
const ANALYTICS = "__analytics";

type Json = string | number | boolean | null | Json[] | { [k: string]: Json };
type Doc = Record<string, Json>;
type Status = { kind: "idle" | "saving" | "ok" | "error" | "info"; msg?: string; url?: string };

// Friendly names and order for the sidebar. Any other top-level key still appears under "Other".
const GROUPS: { title: string; keys: [string, string][] }[] = [
  { title: "Hero & banners", keys: [["profile", "Profile & hero"], ["hero", "Hero switches"], ["announcement", "Announcement banner"], ["marquee", "Moving banner"], ["stats", "Hero stats"], ["brand", "Brand kit (live)"], ["themes", "Brand kits"]] },
  { title: "Story", keys: [["about", "About"], ["experience", "Experience"], ["education", "Education"], ["projects", "Projects"]] },
  { title: "Products", keys: [["products", "Products"], ["solutions", "Solutions"], ["studentKit", "Student Kit"]] },
  { title: "Proof", keys: [["publications", "Publications"], ["certifications", "Certifications"], ["skills", "How I work"], ["techStack", "Tech stack (layers)"], ["spotlights", "Spotlight stories"], ["gallery", "Photo banner"], ["achievements", "Achievements"], ["leadership", "Leadership & events"], ["showLeadership", "Show leadership carousel"], ["collaborations", "Collaborations"]] },
  { title: "Writing", keys: [["caseStudies", "Case studies"], ["blog", "Blog posts"]] },
  { title: "Feeds", keys: [["posts", "LinkedIn posts"], ["github", "GitHub feed"]] },
  { title: "Engage", keys: [["contact", "Contact form"], ["chatbot", "Chatbot rules"], ["faq", "FAQ"]] },
  { title: "Site", keys: [["sections", "Section order & visibility"], ["meta", "SEO"], ["resume", "Resume (ATS)"]] },
];

const HELP: Record<string, string> = {
  [ANALYTICS]: "Who visits the site and which Student Kit tools get used. Counts only: no cookies, no IP addresses.",
  profile: "Your name, role, rotating taglines, intro, portrait and CV file. Upload a new CV here to update every Download CV button.",
  announcement: "The pill shown above the banner. Turn it off with Enabled.",
  marquee: "The scrolling ticker under the banner. Add a logo to any item, or leave it empty for a dot.",
  techStack: "The logo wall in How I work. Each tool has a name, a logo (upload an SVG or pick one; free logos: devicon.dev and simpleicons.org) and a category, which is its layer: Models, Orchestration, Data or Ship. Tick learning for tools you're still picking up; they show dashed with a small label. Logos light up when a stage uses that tool.",
  hero: "Switch extras on the first screen on or off. All are off by default for a calm first visit: side rail, name chip, the big portrait behind the 3D, the floating cards with dashed lines, and the small bar charts under the stats. The moving photo strip under the hero is on by default (showPhotoStrip); its photos come from Gallery. visual picks the 3D piece: crystal (glass crystal with orbiting data tiles), globe (deployments travelling to customer sites) or avatar (point-cloud hologram of you). photo places your picture on the landing section: card (framed photo beside the 3D piece), chip (small round photo above your name) or none. showBento brings back the stats and portrait column; avatarImage is a cut-out photo with a transparent background (PNG), avatarLines are the speech-bubble lines it cycles through.",
  brand: "activeKit is the brand kit visitors see (pick \"rotate\" for a different kit each visit). defaultMode: system follows the visitor's device; dark or light forces it until they use the toggle.",
  themes: "Each brand kit is a font plus flat colours for dark and light mode: background, surface (cards), ink (text), accent and the text colour on accent buttons. accentLight / onAccentLight are used in light mode, for bright accents like lime or gold that need a darker shade on a light page. Rename a kit and pick it again under Brand kit.",
  projects: "Featured projects show first. Leave Image empty to get a generated cover. Each card reads as a story: hook (one punchy line), then problem → built → result. Leave them empty to show the summary instead.",
  products: "Cards in Products & solutions and on /products. Link can be a page on this site (/student-kit) or a full URL; leave GitHub empty to hide the Code button. Untick featured to keep a product off the home page (it still shows on /products).",
  solutions: "What you build for teams. Each has who it is for, the outcome, deliverables (shown on /products) and proof links to projects or case studies.",
  studentKit: "The free tools at /student-kit. Title and intro show on the hub page; untick Enabled to hide the kit, its pages and its links. The tools themselves are code (src/lib/studentKit.ts).",
  posts: "Paste LinkedIn post links with a title, excerpt and photo. Every post photo (plus Spotlight and Gallery photos) plays in the Moments slideshow.",
  chatbot: "The assistant answers with the rule whose keywords best match the question.",
  sections: "Reorder with the arrows; turn sections on or off with Visible.",
  resume: "The plain one-page résumé at /resume for job portals and ATS parsers. Name, contact, education, experience, publications and certifications come from the other sections; here you set the summary, skill lines, résumé projects, extra sections, how many roles to show (0 = all) and whether the phone number appears. Untick Enabled to hide the page.",
  meta: "Title, description, keywords, share image and search-engine verification codes. Drives SEO, social cards, llms.txt and structured data.",
  github: "Live repositories are pulled from GitHub hourly. Hide repos by name.",
  contact: "Messages are emailed to you through Web3Forms using this access key.",
  spotlights: "Big photo stories (Indian Army, championships, parliament…). Each has a tag, title, text, a link and a list of images you can upload, pick, reorder or remove.",
  gallery: "The moving photo banner. Each item is an image with a short caption; Speed sets how fast it scrolls and Enabled hides it.",
  education: "Degrees and schools, newest first. Add a logo to show it beside each entry.",
  experience: "Roles and internships, newest first. Points become the bullet list; add the company logo for the timeline.",
  achievements: "Wins, podiums and awards. Medal picks the disc (gold 1, silver 2, bronze 3, podium trophy, honour star). The photo shows when a visitor points at the row; Link is optional. Order here is the order on the site.",
  leadership: "Positions you held: Role is the big line, Title the event or organisation. Shown as a timeline with the photo beside each; Link is optional.",
  skills: "The How I work loop. Each group is one stage: Symbol picks its icon, Headline and Blurb explain the stage, Items are the tools (the first one is highlighted), Proof names where you used them. Tick Learning on a group to show it as Learning now.",
  collaborations: "Organisations and teams you have worked with. Logos show in the collaborations strip.",
  faq: "Each Q&A also feeds Google's FAQ rich results and AI answer engines",
  caseStudies: "Each one gets its own page at /case-studies/<slug> with SEO metadata. Body supports ## headings, - bullets and blank-line paragraphs. Untick Published to hide a draft.",
  blog: "Each one gets its own page at /blog/<slug> with SEO metadata. Body supports ## headings, - bullets and blank-line paragraphs. Untick Published to hide a draft.",
};

const REQUIRED_RESTORE = ["profile", "sections", "projects"];

type Session = { admin: boolean; configured: boolean; needsUser?: boolean; weak?: boolean; canChangePassword?: boolean; canRecover?: boolean; github?: boolean; publishing: string };
type Loaded = { session: Session; doc?: Doc; error?: string };

async function fetchAll(): Promise<Loaded> {
  try {
    const session = (await fetch("/api/admin/session", { cache: "no-store" }).then((r) => r.json())) as Session;
    if (!session.admin) return { session };
    const res = await fetch("/api/admin/content", { cache: "no-store" });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) return { session, error: d.error || `Could not load content (${res.status}).` };
    return { session, doc: d as Doc };
  } catch {
    return { session: { admin: false, configured: true, publishing: "local" }, error: "Network error loading the admin." };
  }
}

export default function AdminPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [doc, setDoc] = useState<Doc | null>(null);
  const [saved, setSaved] = useState("");
  const [active, setActive] = useState(ANALYTICS);
  const [raw, setRaw] = useState(false);
  const [rawText, setRawText] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [filter, setFilter] = useState("");
  const [preview, setPreview] = useState(false);
  const [pwOpen, setPwOpen] = useState(false);
  const [frameKey, setFrameKey] = useState(0);
  const [hdr, setHdr] = useState(61);
  const headerRef = useRef<HTMLElement>(null);
  const restoreRef = useRef<HTMLInputElement>(null);

  const apply = useCallback((r: Loaded) => {
    setSession(r.session);
    if (r.error) setStatus({ kind: "error", msg: r.error });
    if (r.doc) {
      setDoc(r.doc);
      setSaved(JSON.stringify(r.doc));
    }
  }, []);
  const load = useCallback(() => fetchAll().then(apply), [apply]);
  useEffect(() => { fetchAll().then(apply); }, [apply]);

  // Track the header height (it wraps on small screens) so sticky panels sit below it.
  useLayoutEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setHdr(Math.round(el.getBoundingClientRect().height)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [doc, session]);

  const rawDirty = raw && rawText !== JSON.stringify(doc, null, 2);
  const dirty = doc !== null && (JSON.stringify(doc) !== saved || rawDirty);
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (dirty) e.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const nav = useMemo(() => {
    if (!doc) return GROUPS;
    const known = new Set(GROUPS.flatMap((g) => g.keys.map(([k]) => k)));
    const extra = Object.keys(doc).filter((k) => !known.has(k)).map((k) => [k, pretty(k)] as [string, string]);
    return extra.length ? [...GROUPS, { title: "Other", keys: extra }] : GROUPS;
  }, [doc]);

  // The document as it stands, including unsaved raw-JSON edits. Null when the raw JSON is invalid.
  function current(): Doc | null {
    if (!raw) return doc;
    try { return JSON.parse(rawText); } catch { return null; }
  }

  async function save() {
    if (!doc) return;
    const body = current();
    if (!body) return setStatus({ kind: "error", msg: "JSON is invalid; fix it before saving." });
    if (raw) setDoc(body);
    setStatus({ kind: "saving" });
    try {
      const res = await fetch("/api/admin/content", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const json = await res.json().catch(() => ({ error: `Save failed (${res.status})` }));
      if (!res.ok) return setStatus({ kind: "error", msg: json.error || `Save failed (${res.status})` });
      setSaved(JSON.stringify(body));
      if (raw) setRawText(JSON.stringify(body, null, 2));
      setFrameKey((k) => k + 1);
      setStatus(json.mode === "github"
        ? { kind: "ok", msg: "Published. Vercel is rebuilding; the live site updates in about a minute.", url: json.url }
        : { kind: "ok", msg: "Saved to content/site.json (local mode)." });
    } catch {
      setStatus({ kind: "error", msg: "Save failed: network error. Your edits are still here." });
    }
  }

  // Ctrl/Cmd+S saves. Keep the latest save in a ref so the listener never goes stale.
  const saveRef = useRef(save);
  const canSaveRef = useRef(false);
  useEffect(() => {
    saveRef.current = save;
    canSaveRef.current = dirty && status.kind !== "saving";
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (canSaveRef.current) saveRef.current();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function toggleRaw() {
    if (!raw) {
      setRawText(JSON.stringify(doc, null, 2));
    } else {
      try { setDoc(JSON.parse(rawText)); } catch { return setStatus({ kind: "error", msg: "JSON is invalid; fix it to return to the form." }); }
    }
    setRaw(!raw);
  }

  function revert() {
    if (!dirty || !confirm("Discard all unsaved changes and go back to the last saved version?")) return;
    const last = JSON.parse(saved) as Doc;
    setDoc(last);
    if (raw) setRawText(JSON.stringify(last, null, 2));
    setStatus({ kind: "info", msg: "Unsaved changes discarded." });
  }

  function backup() {
    const body = current();
    if (!body) return setStatus({ kind: "error", msg: "JSON is invalid; fix it before downloading a backup." });
    const blob = new Blob([JSON.stringify(body, null, 2) + "\n"], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `site-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  async function restore(file: File) {
    let parsed: unknown;
    try { parsed = JSON.parse(await file.text()); } catch { return setStatus({ kind: "error", msg: `${file.name} is not valid JSON.` }); }
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return setStatus({ kind: "error", msg: `${file.name} is not a site content file.` });
    const missing = REQUIRED_RESTORE.filter((k) => !(k in (parsed as object)));
    if (missing.length) return setStatus({ kind: "error", msg: `${file.name} is missing: ${missing.join(", ")}.` });
    if (dirty && !confirm("Replace your current unsaved changes with this backup?")) return;
    const next = parsed as Doc;
    setDoc(next);
    if (raw) setRawText(JSON.stringify(next, null, 2));
    if (!(active in next)) setActive("profile");
    setStatus({ kind: "info", msg: `Loaded ${file.name}. Review it, then save to publish.` });
  }

  if (!session) return <Shell><Loader2 className="mx-auto mt-40 size-6 animate-spin" /></Shell>;
  if (!session.admin) return <Login configured={session.configured} needsUser={!!session.needsUser} weak={!!session.weak} canRecover={!!session.canRecover} github={!!session.github} onDone={load} />;
  if (!doc) return <Shell>{status.kind === "error" ? <p className="mt-40 text-center text-sm text-red-600">{status.msg}</p> : <Loader2 className="mx-auto mt-40 size-6 animate-spin" />}</Shell>;

  const github = session.publishing === "github";
  const canChange = !!session.canChangePassword;
  const btn = "inline-flex items-center gap-1.5 rounded-xl border border-black/10 bg-white px-3 py-2 text-sm transition hover:bg-black/[0.03] disabled:opacity-40";
  const activeLabel = active === ANALYTICS ? "Analytics" : nav.flatMap((g) => g.keys).find(([k]) => k === active)?.[1] || pretty(active);

  return (
    <Shell>
      <header ref={headerRef} className="sticky top-0 z-40 border-b border-black/10 bg-[#f4f4f2]/90 px-3 py-2.5 backdrop-blur-xl sm:px-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-black px-3 py-1 font-mono text-xs font-bold tracking-wider text-white">ADMIN</span>
          <span className="hidden text-sm text-black/55 md:inline">{github ? "Saves publish to GitHub → Vercel" : "Local mode: saves write to disk"}</span>
          {dirty && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">Unsaved</span>}
          <div className="ml-auto flex flex-wrap items-center justify-end gap-1.5">
            <button onClick={revert} disabled={!dirty} className={btn} aria-label="Revert unsaved changes" title="Discard unsaved changes"><RotateCcw className="size-4" /><span className="hidden sm:inline">Revert</span></button>
            <button onClick={backup} className={btn} aria-label="Download backup" title="Download the current content as JSON"><Download className="size-4" /><span className="hidden sm:inline">Backup</span></button>
            <button onClick={() => restoreRef.current?.click()} className={btn} aria-label="Restore from backup" title="Load a backup JSON file into the editor"><Upload className="size-4" /><span className="hidden sm:inline">Restore</span></button>
            <input ref={restoreRef} type="file" accept="application/json,.json" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) restore(f); }} />
            <button onClick={toggleRaw} className={btn} aria-label={raw ? "Switch to form view" : "Edit raw JSON"} aria-pressed={raw}><Braces className="size-4" /><span className="hidden sm:inline">{raw ? "Form view" : "JSON"}</span></button>
            <button onClick={() => setPreview(!preview)} className={`${btn} ${preview ? "!border-black !bg-black text-white" : ""}`} aria-label={preview ? "Hide live preview" : "Show live preview"} aria-pressed={preview}>
              {preview ? <EyeOff className="size-4" /> : <Eye className="size-4" />}<span className="hidden sm:inline">Preview</span>
            </button>
            <a href="/" target="_blank" rel="noopener noreferrer" className={btn} aria-label="View site in a new tab"><ExternalLink className="size-4" /><span className="hidden sm:inline">View site</span></a>
            <button onClick={save} disabled={status.kind === "saving" || !dirty} title="Save (Ctrl/Cmd+S)"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white shadow disabled:opacity-40">
              {status.kind === "saving" ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
              {github ? "Save & publish" : "Save"}{dirty && " •"}
            </button>
            <button onClick={() => setPwOpen(true)} className={btn} aria-label="Change admin password" title="Change admin password"><KeyRound className="size-4" /><span className="hidden xl:inline">Password</span></button>
            <button onClick={async () => { if (dirty && !confirm("You have unsaved changes. Log out anyway?")) return; await fetch("/api/admin/logout", { method: "POST" }); setDoc(null); load(); }} title="Log out" aria-label="Log out" className="grid size-9 place-items-center rounded-xl border border-black/10 bg-white"><LogOut className="size-4" /></button>
          </div>
        </div>
        {(status.kind === "ok" || status.kind === "error" || status.kind === "info") && (
          <div role="status" className={`mt-2 flex items-start gap-2 rounded-xl px-3 py-1.5 text-sm ${status.kind === "error" ? "bg-red-50 text-red-700" : status.kind === "ok" ? "bg-emerald-50 text-emerald-800" : "bg-black/[0.04] text-black/70"}`}>
            {status.kind === "ok" && <Check className="mt-0.5 size-4 shrink-0" />}
            <span className="min-w-0 flex-1 break-words">{status.msg} {status.url && <a href={status.url} target="_blank" rel="noopener noreferrer" className="underline">View commit</a>}</span>
            <button onClick={() => setStatus({ kind: "idle" })} aria-label="Dismiss message" className="shrink-0 opacity-60 hover:opacity-100"><X className="size-4" /></button>
          </div>
        )}
      </header>

      <div style={{ ["--hdr" as string]: `${hdr}px` }} className={preview ? "lg:pr-[min(46vw,760px)]" : ""}>
        {raw ? (
          <textarea value={rawText} onChange={(e) => setRawText(e.target.value)} spellCheck={false} aria-label="Raw JSON content"
            className="m-3 h-[calc(100dvh-var(--hdr)-1.5rem)] w-[calc(100%-1.5rem)] rounded-2xl border border-black/10 bg-white p-4 font-mono text-[13px] outline-none sm:m-4 sm:w-[calc(100%-2rem)]" />
        ) : (
          <div className="grid min-h-[calc(100dvh-var(--hdr))] lg:grid-cols-[250px_minmax(0,1fr)]">
            <aside className="min-w-0 border-b border-black/10 p-3 lg:sticky lg:top-[var(--hdr)] lg:h-[calc(100dvh-var(--hdr))] lg:overflow-y-auto lg:border-b-0 lg:border-r">
              <label className="mb-3 flex items-center gap-2 rounded-xl border border-black/10 bg-white px-3 py-2">
                <Search className="size-4 text-black/40" />
                <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Find a section" aria-label="Find a section" className="w-full bg-transparent text-sm outline-none" />
              </label>
              <nav className="flex gap-1 overflow-x-auto pb-1 lg:block lg:space-y-4 lg:pb-0">
                {!filter && (
                  <div className="flex gap-1 lg:block">
                    <p className="hidden px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-black/40 lg:block">Insights</p>
                    <button onClick={() => setActive(ANALYTICS)} aria-current={active === ANALYTICS ? "page" : undefined}
                      className={`block w-full shrink-0 whitespace-nowrap rounded-xl px-3 py-2 text-left text-sm transition ${active === ANALYTICS ? "bg-black text-white" : "hover:bg-black/5"}`}>
                      Analytics
                    </button>
                  </div>
                )}
                {nav.map((g) => {
                  const keys = g.keys.filter(([k, l]) => k in doc && (l.toLowerCase().includes(filter.toLowerCase()) || k.toLowerCase().includes(filter.toLowerCase())));
                  if (!keys.length) return null;
                  return (
                    <div key={g.title} className="flex gap-1 lg:block">
                      <p className="hidden px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-black/40 lg:block">{g.title}</p>
                      {keys.map(([k, l]) => (
                        <button key={k} onClick={() => setActive(k)} aria-current={active === k ? "page" : undefined}
                          className={`block w-full shrink-0 whitespace-nowrap rounded-xl px-3 py-2 text-left text-sm transition ${active === k ? "bg-black text-white" : "hover:bg-black/5"}`}>
                          {l}
                          {Array.isArray(doc[k]) && <span className={`ml-1.5 text-xs ${active === k ? "text-white/60" : "text-black/35"}`}>{(doc[k] as Json[]).length}</span>}
                        </button>
                      ))}
                    </div>
                  );
                })}
              </nav>
            </aside>
            <main className={`mx-auto w-full min-w-0 p-4 sm:p-8 ${active === ANALYTICS ? "max-w-6xl" : "max-w-4xl"}`}>
              <h1 className="text-2xl font-semibold tracking-tight">{activeLabel}</h1>
              {HELP[active] && <p className="mt-1 text-sm text-black/55">{HELP[active]}</p>}
              <div className="mt-6">
                {active === ANALYTICS ? <AnalyticsPanel /> : active in doc
                  ? <Field key={active} name={active} value={doc[active]} onChange={(v) => setDoc({ ...doc, [active]: v })} />
                  : <p className="text-sm text-black/50">This section is not in the content file.</p>}
              </div>
            </main>
          </div>
        )}
      </div>

      {pwOpen && <PasswordDialog canChange={canChange} github={github} onClose={() => setPwOpen(false)} />}

      {preview && (
        <section aria-label="Live preview"
          className="fixed inset-x-0 bottom-0 top-[var(--hdr)] z-30 flex flex-col border-l border-black/10 bg-white shadow-2xl lg:left-auto lg:w-[min(46vw,760px)]"
          style={{ ["--hdr" as string]: `${hdr}px` }}>
          <div className="flex items-center gap-2 border-b border-black/10 bg-[#f4f4f2] px-3 py-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-black/55">Live site</span>
            <span className="min-w-0 flex-1 truncate text-[11px] text-black/45" title={github ? "Saved changes appear here after Vercel redeploys (about a minute)." : "Saved changes appear immediately in local mode (after refresh)."}>
              {github ? "Saved changes appear after redeploy on Vercel (~1 min)." : "Local mode: saved changes appear immediately (after refresh)."}
            </span>
            <button onClick={() => setFrameKey((k) => k + 1)} aria-label="Refresh preview" title="Refresh preview" className="grid size-8 place-items-center rounded-lg border border-black/10 bg-white"><RefreshCw className="size-3.5" /></button>
            <button onClick={() => setPreview(false)} aria-label="Close preview" title="Close preview" className="grid size-8 place-items-center rounded-lg border border-black/10 bg-white"><X className="size-3.5" /></button>
          </div>
          <iframe key={frameKey} src="/" title="Live site preview" className="min-h-0 w-full flex-1 bg-white" />
        </section>
      )}
    </Shell>
  );
}

function PasswordDialog({ canChange, github, onClose }: { canChange: boolean; github: boolean; onClose: () => void }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string; url?: string } | null>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const kinds = [/[a-z]/, /[A-Z]/, /[0-9]/, /[^A-Za-z0-9]/].filter((r) => r.test(next)).length;
  const strength = next.length === 0 ? 0 : next.length < 12 ? 1 : next.length >= 16 && kinds >= 3 ? 3 : 2;
  const mismatch = confirmPw.length > 0 && confirmPw !== next;
  const ready = canChange && current && next.length >= 12 && next === confirmPw && !busy;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!ready) return;
    setBusy(true);
    setMsg(null);
    const res = await fetch("/api/admin/password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ current, next }) }).catch(() => null);
    const data = res ? await res.json().catch(() => ({})) : { error: "Network error. Try again." };
    setBusy(false);
    if (res?.ok) {
      setCurrent(""); setNext(""); setConfirmPw("");
      setMsg({ ok: true, text: "Password changed. Use the new one next time you sign in; other signed-in devices are signed out.", url: data.url });
    } else setMsg({ ok: false, text: data.error || "Could not change the password." });
  }

  const input = "w-full rounded-xl border border-black/15 bg-white px-3 py-2.5 text-sm outline-none focus:border-black";
  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-black/30 p-3 backdrop-blur-sm" onClick={onClose}>
      <form role="dialog" aria-modal="true" aria-label="Change admin password" onSubmit={submit} onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-black/10 bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">Change admin password</h2>
            <p className="mt-1 text-sm text-black/55">At least 12 characters. A short phrase of 4 random words works well.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="grid size-8 shrink-0 place-items-center rounded-lg border border-black/10"><X className="size-4" /></button>
        </div>
        {!canChange ? (
          <p className="mt-5 rounded-xl bg-amber-100 p-3 text-sm text-amber-900">To change the password here, add a random <code>ADMIN_SECRET</code> of 32+ characters in Vercel and redeploy. Until then, change <code>ADMIN_PASSWORD</code> in Vercel.</p>
        ) : (
          <>
            <label className="mt-5 block text-xs font-medium text-black/60">Current password
              <input type={show ? "text" : "password"} value={current} onChange={(e) => setCurrent(e.target.value)} autoComplete="current-password" autoFocus className={`mt-1 ${input}`} />
            </label>
            <label className="mt-3 block text-xs font-medium text-black/60">New password
              <input type={show ? "text" : "password"} value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" className={`mt-1 ${input}`} />
            </label>
            <div className="mt-2 flex items-center gap-2" aria-live="polite">
              <div className="flex flex-1 gap-1">{[1, 2, 3].map((n) => <span key={n} className={`h-1 flex-1 rounded-full ${strength >= n ? (strength === 1 ? "bg-red-500" : strength === 2 ? "bg-amber-500" : "bg-emerald-500") : "bg-black/10"}`} />)}</div>
              <span className="w-20 text-right text-[11px] text-black/50">{["", "Too short", "OK", "Strong"][strength]}</span>
            </div>
            <label className="mt-3 block text-xs font-medium text-black/60">Confirm new password
              <input type={show ? "text" : "password"} value={confirmPw} onChange={(e) => setConfirmPw(e.target.value)} autoComplete="new-password" className={`mt-1 ${input} ${mismatch ? "!border-red-400" : ""}`} />
            </label>
            {mismatch && <p className="mt-1 text-xs text-red-600">Passwords don&apos;t match.</p>}
            <label className="mt-3 flex items-center gap-2 text-xs text-black/60"><input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} /> Show passwords</label>
          </>
        )}
        {msg && <p role="status" className={`mt-4 rounded-xl p-3 text-sm ${msg.ok ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"}`}>{msg.text} {msg.url && <a href={msg.url} target="_blank" rel="noopener noreferrer" className="underline">View commit</a>}</p>}
        {canChange && (
          <>
            <button disabled={!ready} className="mt-5 w-full rounded-xl bg-black py-3 text-sm font-medium text-white disabled:opacity-40">{busy ? "Saving…" : "Change password"}</button>
            <p className="mt-3 text-[11px] leading-relaxed text-black/45">
              {github ? "Saved to the repo as a salted hash locked with ADMIN_SECRET, never the password itself. " : "Saved to content/admin-auth.json as a salted hash. "}
              Forgot it? Use <b>Forgot password?</b> on the sign-in screen with your <code>ADMIN_RECOVERY_KEY</code>, or delete <code>content/admin-auth.json</code> in GitHub and the Vercel <code>ADMIN_PASSWORD</code> works again.
            </p>
          </>
        )}
      </form>
    </div>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return <div className="light-scope min-h-dvh bg-[#f4f4f2] text-[#111]">{children}</div>;
}

const GH_ERRORS: Record<string, string> = {
  denied: "GitHub sign-in was cancelled.",
  expired: "That sign-in link expired. Try again.",
  notallowed: "That GitHub account isn't allowed here. Sign in to GitHub as mounik0313n, then try again.",
  failed: "GitHub sign-in didn't work. Try again.",
  off: "Sign in with GitHub isn't set up yet.",
};

function GithubMark() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4 fill-current">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}

function Login({ configured, needsUser, weak, canRecover, github, onDone }: { configured: boolean; needsUser: boolean; weak: boolean; canRecover: boolean; github: boolean; onDone: () => void }) {
  const [forgot, setForgot] = useState(false);
  const [usePassword, setUsePassword] = useState(!github);
  const [ghError, setGhError] = useState("");
  useEffect(() => {
    // ?gh=… comes back from the GitHub sign-in when it didn't work; show it once, then tidy the URL.
    const code = new URLSearchParams(window.location.search).get("gh");
    if (!code) return;
    setGhError(GH_ERRORS[code] || GH_ERRORS.failed); // eslint-disable-line react-hooks/set-state-in-effect
    window.history.replaceState(null, "", window.location.pathname);
  }, []);
  const [pw, setPw] = useState("");
  const [user, setUser] = useState("");
  const [show, setShow] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      const res = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ user, password: pw }) });
      if (res.ok) return onDone();
      setErr((await res.json().catch(() => ({}))).error || "Login failed");
    } catch {
      setErr("Network error. Try again.");
    } finally {
      setBusy(false);
    }
  }
  if (forgot) return <Recover canRecover={canRecover} onBack={() => setForgot(false)} onDone={onDone} />;
  return (
    <Shell>
      <div className="dot-grid grid min-h-dvh place-items-center p-4">
        <form onSubmit={submit} className="glass w-full max-w-sm p-7">
          <p className="font-dot text-3xl font-black tracking-wider">ADMIN</p>
          <p className="mt-1 text-sm text-black/55">Sign in to edit your portfolio.</p>
          {github && (
            <>
              <a href="/api/admin/github" className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-black py-3 text-sm font-medium text-white hover:bg-black/85">
                <GithubMark /> Sign in with GitHub
              </a>
              {ghError && <p role="alert" className="mt-2 text-sm text-red-600">{ghError}</p>}
              {!usePassword && (
                <button type="button" onClick={() => setUsePassword(true)} className="mt-3 w-full text-center text-xs font-medium text-black/55 underline-offset-2 hover:text-black hover:underline">Use password instead</button>
              )}
            </>
          )}
          {usePassword && (<>
          {github && <p className="mt-5 text-center text-xs text-black/40">or with your password</p>}
          {!configured && <p className="mt-4 rounded-xl bg-amber-100 p-3 text-sm text-amber-900">Admin isn&apos;t set up yet. In Vercel, add <code>ADMIN_PASSWORD</code> (12+ characters) and <code>ADMIN_SECRET</code>, then redeploy.</p>}
          {configured && weak && <p className="mt-4 rounded-xl bg-amber-100 p-3 text-sm text-amber-900">Your <code>ADMIN_PASSWORD</code> is under 12 characters, so sign-in is blocked. Set a longer one in Vercel and redeploy.</p>}
          {needsUser && (
            <input value={user} onChange={(e) => setUser(e.target.value)} placeholder="Username" aria-label="Username" autoFocus autoComplete="username" autoCapitalize="none" spellCheck={false}
              className="mt-5 w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm outline-none focus:border-[var(--accent)]" />
          )}
          <div className={`relative ${needsUser ? "mt-3" : "mt-5"}`}>
            <input type={show ? "text" : "password"} value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Password" aria-label="Password" autoFocus={!needsUser} autoComplete="current-password"
              className="w-full rounded-xl border border-black/10 bg-white py-3 pl-4 pr-16 text-sm outline-none focus:border-[var(--accent)]" />
            <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Hide password" : "Show password"}
              className="absolute inset-y-0 right-2 my-auto h-8 rounded-lg px-2 text-xs font-medium text-black/55 hover:bg-black/5">{show ? "Hide" : "Show"}</button>
          </div>
          {err && <p className="mt-2 text-sm text-red-600">{err}</p>}
          <button disabled={busy || !pw || (needsUser && !user)} className="mt-4 w-full rounded-xl bg-black py-3 text-sm font-medium text-white disabled:opacity-50">{busy ? "Signing in…" : "Sign in"}</button>
          {configured && (
            <button type="button" onClick={() => setForgot(true)} className="mt-3 w-full text-center text-xs font-medium text-black/55 underline-offset-2 hover:text-black hover:underline">Forgot password?</button>
          )}
          </>)}
        </form>
      </div>
    </Shell>
  );
}

/** Forgot password: the recovery key from Vercel sets a new password and signs you in. */
function Recover({ canRecover, onBack, onDone }: { canRecover: boolean; onBack: () => void; onDone: () => void }) {
  const [key, setKey] = useState("");
  const [next, setNext] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState<{ user: string | null } | null>(null);
  const mismatch = confirmPw.length > 0 && confirmPw !== next;
  const ready = canRecover && key.trim() && next.length >= 12 && next === confirmPw && !busy;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!ready) return;
    setBusy(true);
    setErr("");
    const res = await fetch("/api/admin/recover", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ key, next }) }).catch(() => null);
    const data = res ? await res.json().catch(() => ({})) : { error: "Network error. Try again." };
    setBusy(false);
    if (res?.ok) {
      setKey(""); setNext(""); setConfirmPw("");
      setDone({ user: data.user ?? null });
    } else setErr(data.error || "Could not reset the password.");
  }

  const input = "w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm outline-none focus:border-[var(--accent)]";
  return (
    <Shell>
      <div className="dot-grid grid min-h-dvh place-items-center p-4">
        <form onSubmit={submit} className="glass w-full max-w-sm p-7">
          <p className="font-dot text-3xl font-black tracking-wider">RESET</p>
          {done ? (
            <>
              <p className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">
                Password changed and you&apos;re signed in. Every other device was signed out.
                {done.user && <> Your username is <b>{done.user}</b>.</>}
              </p>
              <button type="button" onClick={onDone} className="mt-4 w-full rounded-xl bg-black py-3 text-sm font-medium text-white">Open admin</button>
            </>
          ) : !canRecover ? (
            <>
              <p className="mt-1 text-sm text-black/55">Password reset isn&apos;t switched on yet.</p>
              <div className="mt-4 space-y-2 rounded-xl bg-amber-100 p-3 text-sm text-amber-900">
                <p>In Vercel → Settings → Environment Variables, add <code>ADMIN_RECOVERY_KEY</code> (24+ random characters, saved in your password manager) and redeploy. Then come back here.</p>
                <p>Or set a new <code>ADMIN_PASSWORD</code> there and redeploy; if you ever changed the password in this admin, also delete <code>content/admin-auth.json</code> in GitHub.</p>
              </div>
            </>
          ) : (
            <>
              <p className="mt-1 text-sm text-black/55">Enter your recovery key (<code>ADMIN_RECOVERY_KEY</code> in Vercel) and choose a new password.</p>
              <input type={show ? "text" : "password"} value={key} onChange={(e) => setKey(e.target.value)} placeholder="Recovery key" aria-label="Recovery key" autoFocus autoComplete="off" autoCapitalize="none" spellCheck={false}
                className={`mt-5 ${input}`} />
              <input type={show ? "text" : "password"} value={next} onChange={(e) => setNext(e.target.value)} placeholder="New password (12+ characters)" aria-label="New password" autoComplete="new-password"
                className={`mt-3 ${input}`} />
              <input type={show ? "text" : "password"} value={confirmPw} onChange={(e) => setConfirmPw(e.target.value)} placeholder="Confirm new password" aria-label="Confirm new password" autoComplete="new-password"
                className={`mt-3 ${input} ${mismatch ? "!border-red-400" : ""}`} />
              {mismatch && <p className="mt-1 text-xs text-red-600">Passwords don&apos;t match.</p>}
              {next.length > 0 && next.length < 12 && <p className="mt-1 text-xs text-black/50">Use at least 12 characters.</p>}
              <label className="mt-3 flex items-center gap-2 text-xs text-black/60"><input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} /> Show</label>
              {err && <p className="mt-2 text-sm text-red-600">{err}</p>}
              <button disabled={!ready} className="mt-4 w-full rounded-xl bg-black py-3 text-sm font-medium text-white disabled:opacity-50">{busy ? "Saving…" : "Set new password"}</button>
            </>
          )}
          {!done && (
            <button type="button" onClick={onBack} className="mt-3 w-full text-center text-xs font-medium text-black/55 underline-offset-2 hover:text-black hover:underline">Back to sign in</button>
          )}
        </form>
      </div>
    </Shell>
  );
}
