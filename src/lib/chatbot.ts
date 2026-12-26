import type { SiteContent, Link } from "./types";

export type BotReply = { text: string; link?: Link };

const normalize = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();

/**
 * Rule-based matching: each rule scores one point per keyword found in the
 * message (whole words, or prefixes of 4+ letters so "projects" matches
 * "project"). The best-scoring rule answers; no match gives the fallback.
 */
export function reply(message: string, bot: SiteContent["chatbot"]): BotReply {
  const words = normalize(message).split(" ").filter(Boolean);
  let best: { score: number; rule?: SiteContent["chatbot"]["rules"][number] } = { score: 0 };
  for (const rule of bot.rules) {
    let score = 0;
    for (const kw of rule.keywords.map(normalize)) {
      if (kw.includes(" ")) {
        if (normalize(message).includes(kw)) score += 2;
        continue;
      }
      if (words.some((w) => w === kw || (kw.length >= 4 && (w.startsWith(kw) || kw.startsWith(w) && w.length >= 4)))) score += 1;
    }
    if (score > best.score) best = { score, rule };
  }
  if (!best.rule) return { text: bot.fallback };
  return { text: best.rule.answer, link: best.rule.link };
}
