// Pure keyword logic for the ATS checker. No React, no DOM.

/** Common skills and terms, matched as whole phrases. */
export const SKILLS: string[] = [
  // languages
  "python", "java", "javascript", "typescript", "c++", "c#", "c", "golang", "rust", "kotlin", "swift", "php", "ruby", "scala", "r", "matlab", "sql", "nosql", "html", "css", "bash", "shell scripting",
  // web & frameworks
  "react", "next.js", "angular", "vue", "node.js", "express", "django", "flask", "fastapi", "spring", "spring boot", ".net", "asp.net", "tailwind", "redux", "graphql", "rest api", "rest apis", "microservices", "web development", "full stack", "frontend", "backend",
  // data & ai
  "machine learning", "deep learning", "artificial intelligence", "generative ai", "llm", "llms", "nlp", "natural language processing", "computer vision", "data science", "data analysis", "data analytics", "data engineering", "data visualization", "data structures", "algorithms", "statistics", "pandas", "numpy", "scikit-learn", "tensorflow", "pytorch", "keras", "opencv", "langchain", "rag", "prompt engineering", "hugging face", "power bi", "tableau", "excel", "advanced excel", "looker", "etl", "data pipelines", "data modeling", "data warehouse", "spark", "pyspark", "hadoop", "airflow", "dbt", "databricks", "snowflake", "bigquery", "a/b testing", "feature engineering", "time series",
  // databases
  "mysql", "postgresql", "postgres", "mongodb", "redis", "oracle", "sqlite", "dynamodb", "elasticsearch", "firebase",
  // cloud & devops
  "aws", "azure", "gcp", "google cloud", "docker", "kubernetes", "terraform", "ci/cd", "jenkins", "github actions", "git", "github", "linux", "devops", "serverless", "lambda", "ec2", "s3", "cloud computing",
  // engineering practice
  "oop", "object oriented programming", "system design", "unit testing", "testing", "debugging", "agile", "scrum", "jira", "api", "apis", "security", "networking", "operating systems", "dbms", "embedded systems", "iot", "android", "ios", "flutter", "react native", "figma", "ui/ux",
  // business & soft skills
  "communication", "stakeholder management", "problem solving", "teamwork", "leadership", "project management", "presentation", "analytical skills", "critical thinking", "time management", "customer success", "requirements gathering", "documentation", "salesforce", "sap", "seo", "digital marketing", "content writing", "crm",
];

const STOPWORDS = new Set(
  (
    "a an the and or but if then else of to in on at by for with from as is are was were be been being this that these those it its we you your our they their them he she his her i me my us " +
    "will would can could should may might must shall do does did done have has had having not no yes all any each every some such more most other into over under about above below between " +
    "through during before after up down out off again further once here there when where why how what which who whom also etc per via within across including include includes using use used " +
    "experience experienced ability able work working works team teams strong candidate candidates role roles years year responsibilities responsibility requirements requirement good knowledge skills skill " +
    "job jobs looking join company opportunity preferred plus must-have nice understanding familiarity excellent great well new based help ensure etc. e.g. i.e. like least minimum equivalent related " +
    "degree bachelor bachelors master masters field relevant desired required qualifications qualification apply position day days level levels high best key make making build building develop developing " +
    "hands-on hands across environment fast-paced paced passion passionate self-motivated motivated ideal want need needs part time full-time full intern internship fresher freshers graduate graduates"
  ).split(/\s+/),
);

/** Lowercase, keep + # . / - inside words (c++, c#, node.js, ci/cd), collapse everything else to spaces. */
export function normalise(text: string): string {
  return ` ${text
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9+#./\-\s]/g, " ")
    .replace(/(^|\s)[./\-]+|[./\-]+(?=\s|$)/g, " ")
    .replace(/\s+/g, " ")
    .trim()} `;
}

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Whole-phrase match on normalised text (boundaries are spaces). */
export function hasPhrase(norm: string, phrase: string): boolean {
  return new RegExp(`(?:^|\\s)${esc(phrase)}(?=\\s|$)`).test(norm);
}

export type Term = { term: string; weight: number; dict: boolean };

/** Key terms the job description asks for: dictionary skills found in it, then repeated words and pairs. */
export function extractTerms(jd: string): Term[] {
  const norm = normalise(jd);
  const terms: Term[] = [];
  const seen = new Set<string>();
  for (const s of SKILLS) {
    // "C" and "R" are too ambiguous alone: count them only as "C programming" / "R language".
    if ((s === "c" || s === "r") && !hasPhrase(norm, `${s} programming`) && !hasPhrase(norm, `${s} language`)) continue;
    if (hasPhrase(norm, s) && !seen.has(s)) {
      terms.push({ term: s, weight: 2, dict: true });
      seen.add(s);
    }
  }
  const words = norm.trim().split(" ").filter(Boolean);
  const counts = new Map<string, number>();
  const ok = (w: string) => w.length > 2 && !STOPWORDS.has(w) && !/^\d+$/.test(w);
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    if (ok(w)) counts.set(w, (counts.get(w) || 0) + 1);
    const n = words[i + 1];
    if (n && ok(w) && ok(n)) counts.set(`${w} ${n}`, (counts.get(`${w} ${n}`) || 0) + 1);
  }
  const covered = (t: string) => [...seen].some((s) => s === t || s.includes(t) || t.includes(s));
  const frequent = [...counts.entries()]
    .filter(([t, n]) => n >= 2 && !covered(t))
    .sort((a, b) => b[1] - a[1] || b[0].split(" ").length - a[0].split(" ").length);
  for (const [t] of frequent) {
    // drop a single word already inside a kept pair
    if (!t.includes(" ") && terms.some((x) => !x.dict && x.term.split(" ").includes(t))) continue;
    terms.push({ term: t, weight: 1, dict: false });
    if (terms.filter((x) => !x.dict).length >= 20) break;
  }
  return terms;
}

export type CheckResult = { label: string; pass: boolean; detail: string };

const ACTION_VERBS = [
  "built", "designed", "developed", "created", "led", "managed", "implemented", "launched", "improved", "reduced", "increased", "automated",
  "analysed", "analyzed", "optimised", "optimized", "delivered", "deployed", "engineered", "architected", "migrated", "integrated", "streamlined",
  "trained", "mentored", "organised", "organized", "coordinated", "presented", "researched", "published", "won", "achieved", "collaborated",
  "cleaned", "modelled", "modeled", "tested", "debugged", "wrote", "shipped", "scaled", "cut", "saved", "owned", "drove",
];

export function quickChecks(resume: string): CheckResult[] {
  const words = resume.trim().split(/\s+/).filter(Boolean);
  const wc = words.length;
  const numbers = resume.match(/\b\d+(?:[.,]\d+)?\s*(?:%|\+|k\b|x\b|lakh|crore|hours?|hrs|users|students|ms|s\b)?/gi) || [];
  const metrics = numbers.filter((n) => /%|\+|k$|x$|lakh|crore|hour|hrs|users|students|ms/i.test(n) || Number(n.replace(/,/g, "")) >= 10).length;
  const lines = resume.split(/\n+/).map((l) => l.replace(/^[\s•\-*–·]+/, "").trim()).filter((l) => l.length > 25);
  const verbStarts = lines.filter((l) => ACTION_VERBS.includes(l.split(/\s+/)[0].toLowerCase().replace(/[^a-z]/g, ""))).length;
  const firstPerson = (resume.match(/(^|[\s.])I\s/g) || []).length;
  return [
    { label: "Email address", pass: /[\w.+-]+@[\w-]+\.[\w.]+/.test(resume), detail: "Recruiters need a way to reach you." },
    { label: "Phone number", pass: /(\+?\d[\d\s-]{8,}\d)/.test(resume), detail: "Add a phone number with country code." },
    { label: "LinkedIn or GitHub link", pass: /linkedin\.com|github\.com/i.test(resume), detail: "A profile link backs up your skills." },
    { label: "Length 300–700 words", pass: wc >= 300 && wc <= 700, detail: `${wc} words now. One page for freshers is usually 350–600.` },
    { label: "At least 3 numbers or results", pass: metrics >= 3, detail: `${metrics} found. Numbers (%, users, hours saved) make bullets believable.` },
    { label: "Bullets start with action verbs", pass: lines.length > 0 && verbStarts >= Math.max(2, Math.ceil(lines.length * 0.4)), detail: `${verbStarts} of ${lines.length} lines start with a verb like Built, Led, Reduced.` },
    { label: "Little first person (\"I …\")", pass: firstPerson <= 2, detail: firstPerson ? `"I" appears ${firstPerson} times; résumés usually drop it.` : "Good: written without \"I\"." },
  ];
}

export type AtsResult = { score: number; matched: Term[]; missing: Term[]; checks: CheckResult[] };

export function analyse(jd: string, resume: string): AtsResult {
  const terms = extractTerms(jd);
  const norm = normalise(resume);
  const matched: Term[] = [];
  const missing: Term[] = [];
  // Singular and plural count as the same term ("dashboard" covers "dashboards").
  const found = (t: string) =>
    hasPhrase(norm, t) || (t.length > 3 && (hasPhrase(norm, t.endsWith("s") ? t.slice(0, -1) : `${t}s`)));
  for (const t of terms) (found(t.term) ? matched : missing).push(t);
  const total = terms.reduce((s, t) => s + t.weight, 0);
  const got = matched.reduce((s, t) => s + t.weight, 0);
  missing.sort((a, b) => Number(b.dict) - Number(a.dict));
  return { score: total ? Math.round((got / total) * 100) : 0, matched, missing, checks: quickChecks(resume) };
}
