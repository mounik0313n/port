// Similarity between a draft and pasted sources: runs of k or more identical words
// (after lowercasing and dropping punctuation), found with a set of k-word shingles.
// Pure functions, no React.

export type Token = { word: string; start: number; end: number; excluded: boolean };
export type Run = { from: number; to: number; text: string; words: number };
export type SourceResult = { name: string; matched: number; percent: number; runs: Run[] };
export type Result = { totalWords: number; counted: number; overall: number; sources: SourceResult[]; owner: Int16Array; tokens: Token[] };

const WORD = /[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu;
const norm = (w: string) => w.toLowerCase().replace(/['’]/g, "");

export function tokenize(text: string): Token[] {
  const out: Token[] = [];
  for (const m of text.matchAll(WORD)) out.push({ word: norm(m[0]), start: m.index!, end: m.index! + m[0].length, excluded: false });
  return out;
}

/** Character ranges inside "…" or “…” quotes. */
function quoteRanges(text: string): [number, number][] {
  const r: [number, number][] = [];
  for (const m of text.matchAll(/"[^"\n]{1,2000}"|“[^”]{1,2000}”/g)) r.push([m.index!, m.index! + m[0].length]);
  return r;
}

/** Offset where a References / Bibliography heading starts, or -1. */
export function referencesStart(text: string): number {
  const m = /^[ \t]*(?:\d+\.?\s*)?(references|bibliography|works cited|reference list)\s*:?\s*$/im.exec(text);
  return m ? m.index : -1;
}

function shingles(tokens: { word: string }[], k: number): Set<string> {
  const set = new Set<string>();
  for (let i = 0; i + k <= tokens.length; i++) {
    let s = tokens[i].word;
    for (let j = 1; j < k; j++) s += " " + tokens[i + j].word;
    set.add(s);
  }
  return set;
}

export function compare(
  draft: string,
  sources: { name: string; text: string }[],
  opts: { k: number; ignoreQuotes: boolean; ignoreReferences: boolean },
): Result {
  const k = Math.max(3, opts.k);
  const tokens = tokenize(draft);
  const quotes = opts.ignoreQuotes ? quoteRanges(draft) : [];
  const refAt = opts.ignoreReferences ? referencesStart(draft) : -1;
  for (const t of tokens) {
    if (refAt >= 0 && t.start >= refAt) t.excluded = true;
    else if (quotes.some(([a, b]) => t.start >= a && t.start < b)) t.excluded = true;
  }
  const counted = tokens.filter((t) => !t.excluded).length;
  const owner = new Int16Array(tokens.length).fill(-1);
  const any = new Uint8Array(tokens.length);

  const results: SourceResult[] = sources.map((src, si) => {
    const set = shingles(tokenize(src.text), k);
    const hit = new Uint8Array(tokens.length);
    if (set.size) {
      for (let i = 0; i + k <= tokens.length; i++) {
        let ok = true;
        let s = "";
        for (let j = 0; j < k; j++) {
          const t = tokens[i + j];
          if (t.excluded) { ok = false; break; }
          s += (j ? " " : "") + t.word;
        }
        if (ok && set.has(s)) hit.fill(1, i, i + k);
      }
    }
    const runs: Run[] = [];
    let matched = 0;
    for (let i = 0; i < tokens.length; i++) {
      if (!hit[i]) continue;
      let j = i;
      while (j + 1 < tokens.length && hit[j + 1]) j++;
      runs.push({ from: tokens[i].start, to: tokens[j].end, text: draft.slice(tokens[i].start, tokens[j].end), words: j - i + 1 });
      for (let x = i; x <= j; x++) {
        matched++;
        any[x] = 1;
        if (owner[x] === -1) owner[x] = si;
      }
      i = j;
    }
    runs.sort((a, b) => b.words - a.words);
    return { name: src.name, matched, percent: counted ? (matched / counted) * 100 : 0, runs };
  });

  let union = 0;
  for (let i = 0; i < any.length; i++) union += any[i];
  return { totalWords: tokens.length, counted, overall: counted ? (union / counted) * 100 : 0, sources: results, owner, tokens };
}

export type Segment = { text: string; source: number; excluded: boolean };

/** Splits the draft into plain, matched (by source) and excluded segments for highlighting. */
export function segments(draft: string, r: Result): Segment[] {
  const out: Segment[] = [];
  let pos = 0;
  const push = (text: string, source: number, excluded: boolean) => {
    if (!text) return;
    const last = out[out.length - 1];
    if (last && last.source === source && last.excluded === excluded) last.text += text;
    else out.push({ text, source, excluded });
  };
  r.tokens.forEach((t, i) => {
    const src = r.owner[i];
    const prevSrc = i > 0 ? r.owner[i - 1] : -2;
    // Whitespace between two tokens of the same match stays inside the highlight.
    const gapSource = src >= 0 && src === prevSrc ? src : -1;
    const gapExcluded = t.excluded && i > 0 && r.tokens[i - 1].excluded;
    push(draft.slice(pos, t.start), gapSource, gapExcluded);
    push(draft.slice(t.start, t.end), src, t.excluded);
    pos = t.end;
  });
  push(draft.slice(pos), -1, false);
  return out;
}

/** UGC (Promotion of Academic Integrity and Prevention of Plagiarism in HEIs) Regulations, 2018. */
export function ugcLevel(p: number): string {
  if (p <= 10) return "Level 0: up to 10%, minor similarity, no penalty";
  if (p <= 40) return "Level 1: 10–40%";
  if (p <= 60) return "Level 2: 40–60%";
  return "Level 3: above 60%";
}
