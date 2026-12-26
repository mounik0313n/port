// Tiny, safe renderer for admin-written text: "## " headings, "- " bullets, blank-line paragraphs,
// **bold** and [label](url) links. No HTML is ever injected.
import type { ReactNode } from "react";

function inline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\*\*([^*]+)\*\*|\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/[^\s)]*|#[^\s)]*)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[1]) out.push(<strong key={m.index}>{m[1]}</strong>);
    else out.push(<a key={m.index} href={m[3]} className="text-accent underline underline-offset-4" {...(m[3].startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{m[2]}</a>);
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export default function Prose({ body }: { body: string }) {
  const blocks = body.replace(/\r/g, "").split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  return (
    <div className="space-y-5 text-[1.05rem] leading-relaxed text-ink/85">
      {blocks.map((b, i) => {
        if (b.startsWith("## ")) return <h2 key={i} className="pt-4 text-2xl font-semibold tracking-tight text-ink">{inline(b.slice(3))}</h2>;
        if (b.startsWith("### ")) return <h3 key={i} className="pt-2 text-lg font-semibold text-ink">{inline(b.slice(4))}</h3>;
        const lines = b.split("\n");
        if (lines.every((l) => /^[-*] /.test(l))) {
          return (
            <ul key={i} className="space-y-2">
              {lines.map((l, k) => <li key={k} className="flex gap-3"><span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-accent" /><span>{inline(l.slice(2))}</span></li>)}
            </ul>
          );
        }
        return <p key={i}>{inline(lines.join(" "))}</p>;
      })}
    </div>
  );
}

export const readingMinutes = (body: string) => Math.max(1, Math.round(body.split(/\s+/).length / 220));
