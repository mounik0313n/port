// Reference formatters: APA 7, IEEE, MLA 9 and Harvard (Cite Them Right).
// Output is a list of segments so italics can be shown, copied as HTML, or dropped for plain text.

export type SourceType = "journal" | "conference" | "book" | "chapter" | "web";
export type Style = "apa" | "ieee" | "mla" | "harvard";
export type Ref = {
  id: string; type: SourceType;
  authors: string; // one per line: "Last, First M."
  title: string; container: string; editors: string; publisher: string; year: string;
  volume: string; issue: string; pages: string; doi: string; url: string; accessed: string; place: string;
};
export type Seg = { t: string; i?: boolean };

export const STYLES: { id: Style; name: string }[] = [
  { id: "apa", name: "APA 7th" }, { id: "ieee", name: "IEEE" }, { id: "mla", name: "MLA 9th" }, { id: "harvard", name: "Harvard (Cite Them Right)" },
];
export const TYPES: { id: SourceType; name: string }[] = [
  { id: "journal", name: "Journal article" }, { id: "conference", name: "Conference paper" }, { id: "book", name: "Book" }, { id: "chapter", name: "Book chapter" }, { id: "web", name: "Web page" },
];

export const emptyRef = (type: SourceType = "journal"): Ref => ({ id: Math.random().toString(36).slice(2, 9), type, authors: "", title: "", container: "", editors: "", publisher: "", year: "", volume: "", issue: "", pages: "", doi: "", url: "", accessed: "", place: "" });

type Name = { family: string; given: string };
function names(lines: string): Name[] {
  return lines.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => {
    if (l.includes(",")) { const [f, ...g] = l.split(","); return { family: f.trim(), given: g.join(",").trim() }; }
    const p = l.split(/\s+/);
    return p.length === 1 ? { family: p[0], given: "" } : { family: p[p.length - 1], given: p.slice(0, -1).join(" ") };
  });
}
/** "Mary Jane" -> ["M.", "J."]; "Jean-Paul" -> ["J.-P."]; "A.B." -> ["A.", "B."]. */
function initials(given: string): string[] {
  return given.replace(/\./g, " ").split(/\s+/).filter(Boolean).map((part) => part.split("-").map((x) => `${x[0].toUpperCase()}.`).join("-"));
}
const pages = (p: string) => p.trim().replace(/\s*[-–—]+\s*/g, "–");
const doiUrl = (d: string) => { const x = d.trim().replace(/^https?:\/\/(dx\.)?doi\.org\//i, "").replace(/^doi:\s*/i, ""); return x ? `https://doi.org/${x}` : ""; };
const doiBare = (d: string) => doiUrl(d).replace("https://doi.org/", "");
const end = (s: string) => (/[.?!]$/.test(s) ? s : `${s}.`);
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
function date(iso: string, style: "dmy" | "ieee" | "mla"): string {
  const t = Date.parse(iso); if (Number.isNaN(t)) return "";
  const d = new Date(t); const m = MONTHS[d.getMonth()];
  if (style === "ieee") return `${m.slice(0, 3)}${m.length > 3 ? "." : ""} ${d.getDate()}, ${d.getFullYear()}`;
  if (style === "mla") return `${d.getDate()} ${m.length > 4 ? `${m.slice(0, 3)}.` : m} ${d.getFullYear()}`;
  return `${d.getDate()} ${m} ${d.getFullYear()}`;
}
const joinList = (xs: string[], last: string, serial = true) =>
  xs.length <= 1 ? xs.join("") : xs.length === 2 ? `${xs[0]} ${last} ${xs[1]}` : `${xs.slice(0, -1).join(", ")}${serial ? "," : ""} ${last} ${xs[xs.length - 1]}`;

// ---- Author lists per style ----
function apaAuthors(ns: Name[]): string {
  const f = ns.map((n) => [n.family, initials(n.given).join(" ")].filter(Boolean).join(", "));
  if (f.length <= 1) return f.join("");
  if (f.length <= 20) return `${f.slice(0, -1).join(", ")}, & ${f[f.length - 1]}`;
  return `${f.slice(0, 19).join(", ")}, . . . ${f[f.length - 1]}`;
}
function ieeeAuthors(ns: Name[]): string {
  const f = ns.map((n) => [initials(n.given).join(" "), n.family].filter(Boolean).join(" "));
  if (f.length > 6) return `${f[0]} et al.`;
  return joinList(f, "and", f.length > 2);
}
function mlaAuthors(ns: Name[]): string {
  if (!ns.length) return "";
  const first = [ns[0].family, ns[0].given].filter(Boolean).join(", ");
  if (ns.length === 1) return first;
  if (ns.length === 2) return `${first}, and ${[ns[1].given, ns[1].family].filter(Boolean).join(" ")}`;
  return `${first}, et al`;
}
function harvardAuthors(ns: Name[]): string {
  const f = ns.map((n) => [n.family, initials(n.given).join("")].filter(Boolean).join(", "));
  if (f.length >= 4) return `${f[0]} et al.`;
  return joinList(f, "and", false);
}
const editorsShort = (ns: Name[]) => joinList(ns.map((n) => [initials(n.given).join(" "), n.family].filter(Boolean).join(" ")), "&", false);

// ---- Formatters ----
export function format(r: Ref, style: Style): Seg[] {
  const out: Seg[] = [];
  const add = (t: string, i = false) => { if (t) out.push({ t, i }); };
  const A = names(r.authors), E = names(r.editors);
  const year = r.year.trim();
  const title = r.title.trim().replace(/\.$/, "");
  const cont = r.container.trim();
  const pg = pages(r.pages);
  const doi = doiUrl(r.doi);
  const link = doi || r.url.trim();

  if (style === "apa") {
    const who = apaAuthors(A);
    const y = `(${year || "n.d."}).`;
    const italicTitle = r.type === "book" || r.type === "web";
    if (who) { add(`${end(who)} ${y} `); } else { add(`${end(title)} `, italicTitle); add(`${y} `); }
    if (who) { if (italicTitle) { add(title, true); add(". "); } else add(`${end(title)} `); }
    if (r.type === "journal") {
      add(cont, true);
      if (r.volume) { add(", "); add(r.volume, true); }
      if (r.issue) add(`(${r.issue})`);
      if (pg) add(`, ${pg}`);
      add(". ");
    } else if (r.type === "chapter" || r.type === "conference") {
      add("In ");
      if (E.length) add(`${editorsShort(E)} (${E.length > 1 ? "Eds." : "Ed."}), `);
      add(cont, true);
      add(pg ? ` (pp. ${pg}). ` : ". ");
      if (r.publisher) add(`${end(r.publisher)} `);
    } else if (r.type === "book") {
      if (r.publisher) add(`${end(r.publisher)} `);
    } else if (cont) add(`${end(cont)} `);
    add(link);
  } else if (style === "ieee") {
    const who = ieeeAuthors(A);
    if (who) add(`${who}, `);
    if (r.type === "book") { add(title, true); add(". "); add([r.place, r.publisher].filter(Boolean).join(": ")); add(`${r.place || r.publisher ? ", " : ""}${year}.`); }
    else {
      add(`“${title},” `);
      if (r.type === "journal") {
        add(cont, true);
        add([r.volume && `vol. ${r.volume}`, r.issue && `no. ${r.issue}`, pg && `pp. ${pg}`, year].filter(Boolean).map((x) => `, ${x}`).join(""));
        add(doi ? `, doi: ${doiBare(r.doi)}.` : ".");
      } else if (r.type === "conference") {
        add("in "); add(cont, true);
        add([r.place, year, pg && `pp. ${pg}`].filter(Boolean).map((x) => `, ${x}`).join(""));
        add(doi ? `, doi: ${doiBare(r.doi)}.` : ".");
      } else if (r.type === "chapter") {
        add("in "); add(cont, true);
        if (E.length) add(`, ${editorsShort(E).replace(" & ", " and ")}, ${E.length > 1 ? "Eds" : "Ed"}.`);
        add(` ${[r.place, r.publisher].filter(Boolean).join(": ")}${r.place || r.publisher ? ", " : ""}${year}${pg ? `, pp. ${pg}` : ""}.`);
        if (doi) add(` doi: ${doiBare(r.doi)}.`);
      } else {
        if (cont) add(`${cont}. `);
        if (r.accessed) add(`Accessed: ${date(r.accessed, "ieee")}. `);
        add(`[Online]. Available: ${r.url.trim()}`);
      }
    }
  } else if (style === "mla") {
    const who = mlaAuthors(A);
    if (who) add(`${end(who)} `);
    if (r.type === "book") { add(title, true); add(". "); add([r.publisher, year].filter(Boolean).join(", ")); add(". "); }
    else {
      add(`“${end(title)}” `);
      add(cont, true);
      const bits = r.type === "journal"
        ? [r.volume && `vol. ${r.volume}`, r.issue && `no. ${r.issue}`, year, pg && `pp. ${pg}`]
        : r.type === "web" ? [year] : [E.length ? `edited by ${joinList(E.map((n) => [n.given, n.family].filter(Boolean).join(" ")), "and", false)}` : "", r.publisher, year, pg && `pp. ${pg}`];
      const b = bits.filter(Boolean).join(", ");
      add(cont ? (b ? `, ${b}` : "") : b);
      add(". ");
    }
    if (link) add(`${doi || link.replace(/^https?:\/\//, "")}. `);
    if (r.type === "web" && r.accessed) add(`Accessed ${date(r.accessed, "mla")}.`);
  } else {
    const who = harvardAuthors(A);
    const whole = r.type === "book" || r.type === "web";
    if (who) add(`${who} (${year || "no date"}) `); else { add(title, whole); add(` (${year || "no date"}) `); }
    if (whole) { if (who) { add(title, true); add(". "); } if (r.type === "book") add(`${[r.place, r.publisher].filter(Boolean).join(": ")}${r.place || r.publisher ? ". " : ""}`); }
    else {
      if (who) add(`‘${title}’, `);
      if (r.type === "chapter") {
        add("in ");
        if (E.length) add(`${harvardAuthors(E)} (${E.length > 1 ? "eds" : "ed."}) `);
        add(cont, true);
        add(`. ${[r.place, r.publisher].filter(Boolean).join(": ")}${pg ? `, pp. ${pg}` : ""}. `);
      } else if (r.type === "conference") {
        add(cont, true);
        add(`${r.place ? `. ${r.place}` : ""}${r.publisher ? `. ${r.publisher}` : ""}${pg ? `, pp. ${pg}` : ""}. `);
      } else {
        add(cont, true);
        add(`${r.volume ? `, ${r.volume}` : ""}${r.issue ? `(${r.issue})` : ""}${pg ? `, pp. ${pg}` : ""}. `);
      }
    }
    if (link) add(`Available at: ${link}`);
    if (link && !doi && r.accessed) add(` (Accessed: ${date(r.accessed, "dmy")})`);
    if (link) add(".");
  }
  // Tidy spacing and doubled punctuation.
  const txt = out.map((s) => s.t).join("");
  if (!txt.trim()) return [];
  return out.map((s, i) => ({ ...s, t: i === out.length - 1 ? s.t.trimEnd() : s.t })).filter((s) => s.t);
}

export const toText = (segs: Seg[]) => segs.map((s) => s.t).join("").replace(/\s{2,}/g, " ").replace(/\.\./g, ".").trim();
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
export const toHtml = (segs: Seg[]) => segs.map((s) => (s.i ? `<i>${esc(s.t)}</i>` : esc(s.t))).join("").replace(/\.\./g, ".");

// ---- Crossref ----
type CrossrefWork = {
  type?: string; title?: string[]; "container-title"?: string[]; author?: { given?: string; family?: string; name?: string }[];
  editor?: { given?: string; family?: string }[]; volume?: string; issue?: string; page?: string; publisher?: string; DOI?: string; URL?: string;
  "publisher-location"?: string; "published-print"?: { "date-parts"?: number[][] }; "published-online"?: { "date-parts"?: number[][] }; issued?: { "date-parts"?: number[][] };
};
const strip = (s = "") => s.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
const person = (p: { given?: string; family?: string; name?: string }) => (p.family ? `${p.family}${p.given ? `, ${p.given}` : ""}` : p.name || "");

export async function fetchDoi(doi: string): Promise<Partial<Ref>> {
  const id = doiBare(doi);
  if (!/^10\.\d{4,9}\/\S+$/.test(id)) throw new Error("That doesn't look like a DOI. It should start with 10. (for example 10.1007/978-3-031-12345-6_7).");
  const res = await fetch(`https://api.crossref.org/works/${encodeURIComponent(id)}`);
  if (res.status === 404) throw new Error("Crossref has no record of this DOI. Check it, or fill in the details by hand.");
  if (!res.ok) throw new Error(`Crossref didn't answer (HTTP ${res.status}). Try again in a minute.`);
  const w = ((await res.json()) as { message: CrossrefWork }).message;
  const parts = (w["published-print"] ?? w["published-online"] ?? w.issued)?.["date-parts"]?.[0];
  const t = w.type ?? "";
  const type: SourceType = t === "proceedings-article" ? "conference" : t === "book-chapter" ? "chapter" : /book|monograph/.test(t) ? "book" : "journal";
  return {
    type,
    authors: (w.author ?? []).map(person).filter(Boolean).join("\n"),
    editors: (w.editor ?? []).map(person).filter(Boolean).join("\n"),
    title: strip(w.title?.[0]),
    container: strip(w["container-title"]?.[0]),
    publisher: strip(w.publisher),
    place: strip(w["publisher-location"]),
    year: parts?.[0] ? String(parts[0]) : "",
    volume: w.volume ?? "", issue: w.issue ?? "", pages: w.page ?? "",
    doi: w.DOI ?? id, url: "",
  };
}
