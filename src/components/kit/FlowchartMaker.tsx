"use client";
import { track } from "@/components/site/Analytics";
import { useEffect, useRef, useState } from "react";
import { Check, Copy, FileImage, FileCode2, Loader2 } from "lucide-react";
import { useLocal } from "@/components/kit/useLocal";
import { STORAGE } from "@/lib/studentKit";
import { field, labelCls, panel, smallBtn } from "@/components/kit/ui";

const TEMPLATES: Record<string, string> = {
  "Algorithm (with decision)": `flowchart TD
  A([Start]) --> B[/Read number n/]
  B --> C{Is n % 2 == 0?}
  C -->|yes| D["Print Even"]
  C -->|no| E["Print Odd"]
  D --> F([End])
  E --> F`,
  "Project architecture": `flowchart LR
  U[User / Browser] --> FE[Frontend: React]
  FE -->|REST / JSON| API[Backend API: FastAPI]
  API --> DB[(PostgreSQL)]
  API --> V[(Vector store)]
  API --> LLM[LLM: Claude / Gemini]
  subgraph Cloud
    API
    DB
    V
  end`,
  "Data pipeline": `flowchart LR
  S1[CSV / Excel] --> I[Ingest]
  S2[API / Sensors] --> I
  I --> C[Clean and validate]
  C --> T[Transform and feature engineering]
  T --> W[(Warehouse)]
  W --> D[Dashboard: Power BI]
  W --> M[ML model]
  M --> D`,
  "Login flow": `flowchart TD
  A([Open app]) --> B[Enter email and password]
  B --> C{Valid?}
  C -->|no| E[Show error] --> B
  C -->|yes| D{2FA on?}
  D -->|yes| F[Enter OTP] --> G([Dashboard])
  D -->|no| G`,
  "Research methodology": `flowchart TD
  A[Problem statement] --> B[Literature review]
  B --> C[Research gap and objectives]
  C --> D[Data collection]
  D --> E[Preprocessing]
  E --> F[Model / method]
  F --> G[Evaluation: metrics, baselines]
  G --> H{Objectives met?}
  H -->|no| F
  H -->|yes| I[Results and conclusion]`,
  "Sequence diagram": `sequenceDiagram
  actor User
  participant App
  participant Server
  User->>App: Tap "Login"
  App->>Server: POST /login
  Server-->>App: 200 + token
  App-->>User: Show dashboard`,
  Blank: `flowchart TD
  A[Start] --> B[Next step]`,
};

const THEMES = ["neutral", "default", "forest", "base"] as const;
type State = { code: string; theme: (typeof THEMES)[number] };
const initial: State = { code: TEMPLATES["Algorithm (with decision)"], theme: "neutral" };

type Mermaid = typeof import("mermaid").default;
let mermaidPromise: Promise<Mermaid> | null = null;
const loadMermaid = () => (mermaidPromise ??= import("mermaid").then((m) => m.default));

const download = (url: string, name: string) => {
  track("flowchart:export");
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
};

export default function FlowchartMaker() {
  const [s, set] = useLocal<State>(STORAGE.flowchart, initial);
  const [svg, setSvg] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [note, setNote] = useState("");
  const counter = useRef(0);

  // Render (client only) after a short pause in typing; keep the last good diagram on errors.
  useEffect(() => {
    let cancelled = false;
    const t = setTimeout(async () => {
      const mermaid = await loadMermaid();
      mermaid.initialize({ startOnLoad: false, securityLevel: "strict", theme: s.theme });
      const id = `flow-${++counter.current}`;
      try {
        await mermaid.parse(s.code);
        const out = await mermaid.render(id, s.code);
        if (!cancelled) { setSvg(out.svg); setError(""); }
      } catch (e) {
        document.getElementById(`d${id}`)?.remove();
        document.getElementById(id)?.remove();
        if (!cancelled) setError(String((e as Error)?.message || e).split("\n").slice(0, 4).join("\n"));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 300);
    return () => { cancelled = true; clearTimeout(t); };
  }, [s.code, s.theme]);

  const firstLine = s.code.trimStart().split("\n")[0] ?? "";
  const dir = firstLine.match(/^(flowchart|graph)\s+(TD|TB|LR|RL|BT)/i)?.[2]?.toUpperCase();
  const setDir = (d: "TD" | "LR") => set((p) => ({ ...p, code: p.code.replace(/^(\s*)(flowchart|graph)\s+(TD|TB|LR|RL|BT)/i, `$1$2 ${d}`) }));

  const exportSvg = () => {
    const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    download(url, "flowchart.svg");
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const exportPng = () => {
    const doc = new DOMParser().parseFromString(svg, "image/svg+xml");
    const el = doc.documentElement;
    const vb = (el.getAttribute("viewBox") || "0 0 800 600").split(/[\s,]+/).map(Number);
    const [w, h] = [vb[2] || 800, vb[3] || 600];
    el.setAttribute("width", String(w));
    el.setAttribute("height", String(h));
    el.removeAttribute("style");
    const img = new Image();
    img.onload = () => {
      const scale = 2;
      const canvas = document.createElement("canvas");
      canvas.width = Math.ceil(w * scale);
      canvas.height = Math.ceil(h * scale);
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      try {
      canvas.toBlob((b) => {
        if (!b) return;
        const url = URL.createObjectURL(b);
        download(url, "flowchart.png");
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }, "image/png");
      } catch {
        setNote("This browser blocked PNG export. Download the SVG instead; Word and Google Docs accept it.");
      }
    };
    img.onerror = () => setNote("PNG export failed in this browser. Download the SVG instead.");
    setNote("");
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(el))}`;
  };

  const copy = async () => {
    try { await navigator.clipboard.writeText(s.code); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { /* clipboard blocked */ }
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1.3fr]">
      <div className="grid h-fit gap-4">
        <div className={panel}>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className={labelCls}>Template
              <select className={field} value="" onChange={(e) => { const k = e.target.value; if (k && (s.code === initial.code || confirm("Replace your diagram with this template?"))) set((p) => ({ ...p, code: TEMPLATES[k] })); }}>
                <option value="">Choose a template…</option>
                {Object.keys(TEMPLATES).map((k) => <option key={k} value={k}>{k}</option>)}
              </select>
            </label>
            <label className={labelCls}>Style
              <select className={field} value={s.theme} onChange={(e) => set((p) => ({ ...p, theme: e.target.value as State["theme"] }))}>
                {THEMES.map((t) => <option key={t} value={t}>{t[0].toUpperCase() + t.slice(1)}</option>)}
              </select>
            </label>
          </div>
          {dir && (
            <div className="mt-3 flex items-center gap-2 text-xs text-ink/80" role="group" aria-label="Direction">
              Direction:
              {(["TD", "LR"] as const).map((d) => (
                <button key={d} type="button" onClick={() => setDir(d)} aria-pressed={dir === d || (d === "TD" && dir === "TB")}
                  className={`rounded-full border px-3 py-1 transition ${dir === d || (d === "TD" && dir === "TB") ? "border-transparent bg-ink text-[var(--bg)]" : "border-[var(--line)] hover:border-accent"}`}>
                  {d === "TD" ? "Top → down" : "Left → right"}
                </button>
              ))}
            </div>
          )}
          <label className={`${labelCls} mt-4`}>Diagram text (Mermaid)
            <textarea className={`${field} min-h-72 resize-y font-mono text-[13px] leading-relaxed`} spellCheck={false} value={s.code}
              onChange={(e) => set((p) => ({ ...p, code: e.target.value }))} aria-invalid={!!error} aria-describedby="flow-error" />
          </label>
          <p id="flow-error" className="mt-2 min-h-5 whitespace-pre-wrap font-mono text-xs text-accent" aria-live="polite">{error && `Can't draw this yet: ${error}`}</p>
        </div>
        <details className={panel}>
          <summary className="cursor-pointer text-sm font-medium">Syntax cheat sheet</summary>
          <ul className="mt-3 grid gap-1.5 font-mono text-xs text-ink/85">
            <li><b>flowchart TD</b>: first line; TD = top-down, LR = left-right</li>
            <li><b>A --&gt; B</b>: arrow from A to B</li>
            <li><b>A[Box]</b> · <b>A(Rounded)</b> · <b>A([Start/End])</b> · <b>A[(Database)]</b></li>
            <li><b>A{"{"}Decision?{"}"}</b>: diamond</li>
            <li><b>A --&gt;|yes| B</b>: label on an arrow</li>
            <li><b>A -.-&gt; B</b>: dotted · <b>A ==&gt; B</b>: thick</li>
            <li><b>subgraph Name</b> … <b>end</b>: group boxes</li>
          </ul>
        </details>
      </div>

      <div className={`${panel} h-fit lg:sticky lg:top-24`}>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <p className="label mr-auto">Preview</p>
          <button type="button" className={smallBtn} onClick={exportPng} disabled={!svg}><FileImage className="size-3.5" aria-hidden /> PNG</button>
          <button type="button" className={smallBtn} onClick={exportSvg} disabled={!svg}><FileCode2 className="size-3.5" aria-hidden /> SVG</button>
          <button type="button" className={smallBtn} onClick={copy}>{copied ? <Check className="size-3.5" aria-hidden /> : <Copy className="size-3.5" aria-hidden />} {copied ? "Copied" : "Copy code"}</button>
        </div>
        <div className="grid min-h-80 place-items-center overflow-auto rounded-2xl bg-[#fff] p-4 text-[#111] [&_svg]:h-auto [&_svg]:max-w-full" aria-label="Flowchart preview" role="img">
          {loading && !svg ? <Loader2 className="size-6 animate-spin text-[#888]" aria-hidden /> : <div dangerouslySetInnerHTML={{ __html: svg }} />}
        </div>
        {note && <p className="mt-2 text-xs text-accent" role="alert">{note}</p>}
        <p className="mt-2 text-xs text-muted">Drawn in your browser with Mermaid. PNG is exported at 2× for crisp reports.</p>
      </div>
    </div>
  );
}
