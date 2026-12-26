"use client";
import { useState } from "react";
import {
  ArrowRight, CheckCircle2, Download, Loader2, Mail, MapPin, Phone,
} from "lucide-react";
import { Github, Linkedin } from "./BrandIcons";
import type { SiteContent } from "@/lib/types";

type State = "idle" | "sending" | "sent" | "error";

export default function Contact({ c }: { c: SiteContent }) {
  const p = c.profile;
  const [state, setState] = useState<State>("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    if (data.botcheck) return; // honeypot: bots fill hidden fields
    const key = c.contact.web3formsKey || process.env.NEXT_PUBLIC_WEB3FORMS_KEY;
    if (!key) {
      window.location.href = `mailto:${p.email}?subject=${encodeURIComponent(data.subject || "Hello")}&body=${encodeURIComponent(`${data.message}\n\n${data.name} · ${data.email}`)}`;
      return;
    }
    setState("sending");
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ access_key: key, from_name: "Portfolio contact form", subject: `Portfolio: ${data.subject}`, name: data.name, email: data.email, message: data.message, replyto: data.email }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.message || "Could not send");
      setState("sent");
      form.reset();
    } catch (err) {
      setError((err as Error).message);
      setState("error");
    }
  }

  const field = "w-full rounded-2xl border border-[var(--line)] bg-[var(--bg)] px-4 py-3 text-sm text-ink outline-none transition placeholder:text-muted/70 hover:border-[color-mix(in_oklab,var(--ink)_22%,transparent)] focus:border-accent focus:shadow-[0_0_0_4px_color-mix(in_oklab,var(--accent)_18%,transparent)]";

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_1.25fr]">
      <div className="glass-dark relative flex flex-col overflow-hidden rounded-[var(--radius)] p-6 sm:p-8">
        <p className="label !text-snow/60">Contact</p>
        <h3 className="mt-3 text-3xl font-semibold leading-tight tracking-tight">{c.contact.heading}</h3>
        <p className="mt-3 text-sm leading-relaxed text-snow/70">{c.contact.text}</p>
        <ul className="mt-6 space-y-3 text-sm">
          <li><a href={`mailto:${p.email}`} className="flex items-center gap-3 hover:text-accent"><Mail className="size-4" />{p.email}</a></li>
          {p.showPhone && p.phone && <li><a href={`tel:${p.phone.replace(/\s/g, "")}`} className="flex items-center gap-3 hover:text-accent"><Phone className="size-4" />{p.phone}</a></li>}
          <li className="flex items-center gap-3"><MapPin className="size-4" />{p.location}</li>
        </ul>
        <div className="relative mt-auto flex flex-wrap gap-2 pt-8">
          <a href={p.cv} download className="btn btn-accent"><Download className="size-4" /> Download CV</a>
          <a href={p.linkedin} target="_blank" rel="noopener noreferrer" className="btn border border-white/15 bg-white/10" aria-label="LinkedIn"><Linkedin className="size-4" /></a>
          <a href={p.github} target="_blank" rel="noopener noreferrer" className="btn border border-white/15 bg-white/10" aria-label="GitHub"><Github className="size-4" /></a>
        </div>
      </div>

      <form onSubmit={onSubmit} className="glass grid gap-3 p-6 sm:grid-cols-2 sm:p-8">
        <input type="checkbox" name="botcheck" className="hidden" tabIndex={-1} autoComplete="off" />
        <label className="grid gap-1.5 text-xs font-medium">Name<input name="name" required autoComplete="name" placeholder="Your name" className={field} /></label>
        <label className="grid gap-1.5 text-xs font-medium">Email<input name="email" type="email" required autoComplete="email" placeholder="you@company.com" className={field} /></label>
        <label className="grid gap-1.5 text-xs font-medium sm:col-span-2">Subject<input name="subject" required placeholder="Role, project or just hello" className={field} /></label>
        <label className="grid gap-1.5 text-xs font-medium sm:col-span-2">Message<textarea name="message" required rows={6} placeholder="Tell me a little about it…" className={`${field} resize-none`} /></label>
        <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
          <button type="submit" disabled={state === "sending"} className="btn btn-dark disabled:opacity-60">
            {state === "sending" ? <><Loader2 className="size-4 animate-spin" /> Sending…</> : <>Send message <ArrowRight className="size-4" /></>}
          </button>
          <p aria-live="polite" className="text-sm">
            {state === "sent" && <span className="flex items-center gap-1.5 text-emerald-700"><CheckCircle2 className="size-4" /> Sent! I&apos;ll reply soon.</span>}
            {state === "error" && <span className="text-red-600">Couldn&apos;t send ({error}). Email me directly instead.</span>}
          </p>
        </div>
      </form>
    </div>
  );
}
