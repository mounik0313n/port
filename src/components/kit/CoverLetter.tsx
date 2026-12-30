"use client";
import { track } from "@/components/site/Analytics";
import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy, Download, FileText, RotateCcw } from "lucide-react";
import { useLocal, readLocal } from "@/components/kit/useLocal";
import { field, labelCls, panel, smallBtn } from "@/components/kit/ui";
import { STORAGE } from "@/lib/studentKit";
import type { ResumeData } from "@/lib/resumeData";

type Cover = {
  name: string; email: string; phone: string; headline: string;
  role: string; company: string; manager: string;
  type: "Internship" | "Full-time fresher";
  why: string; proof: string; skills: string;
  tone: "Formal" | "Warm";
  /** The user's own edit of the letter; null means "use the generated one". */
  custom: string | null;
};

const initial: Cover = {
  name: "", email: "", phone: "", headline: "", role: "", company: "", manager: "",
  type: "Internship", why: "", proof: "", skills: "", tone: "Formal", custom: null,
};

const PRINT_CSS = `@media print { @page{size:A4;margin:20mm} body *{visibility:hidden!important} #cl-sheet,#cl-sheet *{visibility:visible!important} #cl-sheet{position:absolute;left:0;top:0;width:100%;display:block!important;white-space:pre-wrap;font:12pt/1.5 Georgia,serif} }`;

const sentence = (s: string) => {
  const t = s.trim().replace(/\s+/g, " ");
  if (!t) return "";
  const cap = t[0].toUpperCase() + t.slice(1);
  return /[.!?]$/.test(cap) ? cap : `${cap}.`;
};

const list = (items: string[]) =>
  items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;

export function buildLetter(c: Cover): string {
  const role = c.role.trim() || "[role]";
  const company = c.company.trim() || "[company]";
  const warm = c.tone === "Warm";
  const greeting = c.manager.trim() ? `Dear ${c.manager.trim()},` : "Dear Hiring Manager,";
  const kind = c.type === "Internship" ? `the ${role} internship` : `the ${role} role`;
  const who = c.headline.trim()
    ? `I am ${/^[aeiou]/i.test(c.headline.trim()) ? "an" : "a"} ${c.headline.trim().replace(/\.$/, "")}`
    : c.type === "Internship" ? "I am a student" : "I am a recent graduate";
  const skills = c.skills.split(",").map((x) => x.trim()).filter(Boolean).slice(0, 4);

  const p1 = warm
    ? `I'm excited to apply for ${kind} at ${company}. ${who}, and this is exactly the kind of work I want to grow in.`
    : `I am writing to apply for ${kind} at ${company}. ${who}, and I would like to bring my skills to your team.`;
  const proof = sentence(c.proof) || "[One project or result that matches the role, with a number.]";
  const p2 = `${proof}${skills.length ? ` ${warm ? "Along the way I've built real confidence in" : "Through this work I have built hands-on skills in"} ${list(skills)}.` : ""}`;
  const why = sentence(c.why) || `[One specific reason you want to work at ${company}.]`;
  const p3 = `${warm ? `What draws me to ${company}:` : `I am keen to join ${company} because`} ${warm ? why : why[0].toLowerCase() + why.slice(1)}`;
  const p4 = warm
    ? `I'd love a short call to talk about how I can help. Thank you for reading, and I hope to hear from you.`
    : `I would welcome a short call to discuss how I can contribute. Thank you for your time and consideration.`;
  const contact = [c.email.trim(), c.phone.trim()].filter(Boolean).join(" | ");
  const sign = [warm ? "Warm regards," : "Sincerely,", c.name.trim() || "[Your name]", contact].filter(Boolean).join("\n");
  return [greeting, p1, p2, p3, p4, sign].join("\n\n");
}

export default function CoverLetter() {
  const [c, set, loaded] = useLocal<Cover>(STORAGE.cover, initial);
  const [copied, setCopied] = useState(false);
  const prefilled = useRef(false);

  // Fill empty contact fields once from the Résumé Builder.
  useEffect(() => {
    if (!loaded || prefilled.current) return;
    prefilled.current = true;
    const r = readLocal<ResumeData>(STORAGE.resume);
    if (!r) return;
    const skills = (r.skills || []).flatMap((s) => (s.value || "").split(",")).map((x) => x.trim()).filter(Boolean).slice(0, 4).join(", ");
    set((p) => ({
      ...p,
      name: p.name || r.name || "",
      email: p.email || r.email || "",
      phone: p.phone || r.phone || "",
      headline: p.headline || r.headline || "",
      skills: p.skills || skills,
    }));
  }, [loaded, set]);

  const generated = useMemo(() => buildLetter(c), [c]);
  const text = c.custom ?? generated;
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;

  const up = <K extends keyof Cover>(k: K) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    set({ ...c, [k]: e.target.value } as Cover);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch { /* clipboard blocked */ }
  };
  const download = () => {
    track("cover:download");
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `Cover_letter_${(c.company || "company").replace(/[^\w-]+/g, "_")}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const input = (k: keyof Cover, label: string, ph: string, extra: Partial<React.InputHTMLAttributes<HTMLInputElement>> = {}) => (
    <label className={labelCls}>
      {label}
      <input value={String(c[k] ?? "")} onChange={up(k)} placeholder={ph} className={field} {...extra} />
    </label>
  );

  return (
    <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
      <style>{PRINT_CSS}</style>
      <div className="grid content-start gap-4">
        <div className={`${panel} grid gap-3 sm:grid-cols-2`}>
          <p className="label sm:col-span-2">You</p>
          {input("name", "Your name", "Aarav Sharma", { autoComplete: "name" })}
          {input("email", "Email", "you@example.com", { type: "email", autoComplete: "email" })}
          {input("phone", "Phone", "+91 98765 43210", { autoComplete: "tel" })}
          {input("headline", "Who you are (optional)", "final-year B.Tech CSE student")}
        </div>
        <div className={`${panel} grid gap-3 sm:grid-cols-2`}>
          <p className="label sm:col-span-2">The job</p>
          {input("role", "Role", "Data Analyst")}
          {input("company", "Company", "Acme Analytics")}
          {input("manager", "Hiring manager (optional)", "Ms. Priya Rao")}
          <label className={labelCls}>
            Type
            <select value={c.type} onChange={up("type")} className={field}>
              <option>Internship</option>
              <option>Full-time fresher</option>
            </select>
          </label>
          <label className={`${labelCls} sm:col-span-2`}>
            Why this company (one sentence)
            <textarea rows={2} value={c.why} onChange={up("why")} placeholder="Your fraud-detection work for small banks is the kind of applied ML I want to do." className={`${field} resize-y`} />
          </label>
          <label className={`${labelCls} sm:col-span-2`}>
            Proof: one project or result
            <textarea rows={3} value={c.proof} onChange={up("proof")} placeholder="I built a placement dashboard in Python that 300+ students used in its first month." className={`${field} resize-y`} />
          </label>
          {input("skills", "Top skills (comma-separated)", "Python, SQL, Power BI")}
          <label className={labelCls}>
            Tone
            <select value={c.tone} onChange={up("tone")} className={field}>
              <option>Formal</option>
              <option>Warm</option>
            </select>
          </label>
        </div>
      </div>

      <div className={`${panel} grid content-start gap-3`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="cl-text" className="label">Your letter</label>
          <span className={`text-xs tabular-nums ${words > 250 ? "text-accent" : "text-muted"}`} aria-live="polite">
            {words} words{words > 250 ? " · aim for under 250" : ""}
          </span>
        </div>
        <textarea
          id="cl-text"
          rows={22}
          value={text}
          onChange={(e) => set({ ...c, custom: e.target.value })}
          className={`${field} resize-y font-serif leading-relaxed`}
        />
        {c.custom !== null && <p className="text-xs text-muted">You edited the letter, so field changes no longer rewrite it.</p>}
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={copy} className="btn btn-accent !py-2 text-sm">
            {copied ? <Check className="size-4" /> : <Copy className="size-4" />} {copied ? "Copied" : "Copy"}
          </button>
          <button type="button" onClick={download} className={smallBtn}><Download className="size-3.5" /> Download .txt</button>
          <button type="button" onClick={() => { track("cover:pdf"); window.print(); }} className={smallBtn}><FileText className="size-3.5" /> Save as PDF</button>
          {c.custom !== null && (
            <button type="button" onClick={() => set({ ...c, custom: null })} className={smallBtn}><RotateCcw className="size-3.5" /> Reset to generated</button>
          )}
        </div>
      </div>

      <div id="cl-sheet" className="hidden bg-[#fff] text-[#111]" aria-hidden>{text}</div>
    </div>
  );
}
