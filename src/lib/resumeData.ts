// The Résumé Builder's data shape. The ATS checker and the cover letter builder read it
// from localStorage (STORAGE.resume in studentKit.ts), so it lives here, shared.

export type ResumeEntry = {
  /** Degree, job title or project name. */
  title: string;
  /** School, company or tech used. */
  org: string;
  location: string;
  /** Free text, e.g. "Jun 2024 – Aug 2024" or "2022 – 2026". */
  period: string;
  /** CGPA / percentage for education; link for projects. */
  extra: string;
  bullets: string[];
};

export type ResumeData = {
  name: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  links: { label: string; url: string }[];
  summary: string;
  education: ResumeEntry[];
  experience: ResumeEntry[];
  projects: ResumeEntry[];
  skills: { label: string; value: string }[];
  /** Certifications, achievements, positions of responsibility… one line each. */
  extras: { heading: string; lines: string[] }[];
  /** Section order on the page. */
  order: ("summary" | "education" | "experience" | "projects" | "skills" | "extras")[];
  /** "classic": LaTeX-style serif layout (default). "modern": the sans/serif layout with a headline. */
  template: "classic" | "modern";
  /** Font for the modern template. */
  font: "sans" | "serif";
};

/** Section order of the classic (LaTeX) layout: summary, education, skills, experience, projects, extras. */
export const CLASSIC_ORDER: ResumeData["order"] = ["summary", "education", "skills", "experience", "projects", "extras"];

/** Fill anything missing (older saves, imports) from a blank résumé. */
export const normalizeResume = (r: Partial<ResumeData> | null | undefined): ResumeData => {
  const b = blankResume();
  const x = { ...b, ...(r ?? {}) } as ResumeData;
  return { ...x, template: x.template === "modern" ? "modern" : "classic", font: x.font === "serif" ? "serif" : "sans" };
};

export const emptyEntry = (): ResumeEntry => ({ title: "", org: "", location: "", period: "", extra: "", bullets: [""] });

export const blankResume = (): ResumeData => ({
  name: "",
  headline: "",
  email: "",
  phone: "",
  location: "",
  links: [{ label: "LinkedIn", url: "" }, { label: "GitHub", url: "" }],
  summary: "",
  education: [emptyEntry()],
  experience: [],
  projects: [emptyEntry()],
  skills: [{ label: "Languages", value: "" }, { label: "Tools", value: "" }],
  extras: [{ heading: "Achievements", lines: [""] }],
  order: [...CLASSIC_ORDER],
  template: "classic",
  font: "sans",
});

/** A realistic fresher example (fictional person) so visitors see what good looks like. */
export const sampleResume = (): ResumeData => ({
  name: "Aarav Sharma",
  headline: "",
  email: "aarav.sharma@example.com",
  phone: "+91 98765 43210",
  location: "Hyderabad, India",
  links: [
    { label: "LinkedIn", url: "linkedin.com/in/aarav-sharma" },
    { label: "GitHub", url: "github.com/aarav-sharma" },
  ],
  summary:
    "Final-year Computer Science undergraduate focused on data analytics and applied AI. Built a placement-analytics dashboard used by 300+ students and a cited Q&A chatbot over course notes. Skilled in Python, SQL and Power BI; looking for a data or software engineering internship.",
  education: [
    { title: "B.Tech in Computer Science and Engineering", org: "Example Institute of Technology", location: "Hyderabad", period: "2022 – 2026", extra: "CGPA: 8.4", bullets: [] },
    { title: "Intermediate (MPC)", org: "Example Junior College", location: "Hyderabad", period: "2020 – 2022", extra: "91%", bullets: [] },
    { title: "CBSE Class X", org: "Example Public School", location: "Hyderabad", period: "2019 – 2020", extra: "CGPA: 9.6/10", bullets: [] },
  ],
  experience: [
    {
      title: "Data Analyst Intern",
      org: "Example Analytics Pvt. Ltd.",
      location: "",
      period: "Jun 2025 – Aug 2025",
      extra: "",
      bullets: [
        "Cleaned and joined 120k sales records in SQL and Python, cutting a weekly report from 3 hours to 20 minutes.",
        "Built a Power BI dashboard for 5 regional managers to track returns and stock-outs.",
        "Wrote CTE and window-function queries for monthly cohort retention used in leadership reviews.",
      ],
    },
  ],
  projects: [
    {
      title: "Placement Analytics Dashboard",
      org: "Python, pandas, Streamlit, Power BI",
      location: "",
      period: "",
      extra: "",
      bullets: [
        "Analysed 4 years of placement data to show which skills and CGPA bands get shortlisted.",
        "Shared with the placement cell; 300+ students used it in the first month.",
      ],
    },
    {
      title: "Course Notes Q&A Chatbot",
      org: "Python, LangChain, FAISS, Flask",
      location: "",
      period: "",
      extra: "",
      bullets: ["Answers questions from course PDFs with page citations; 82% correct on a 50-question test set."],
    },
  ],
  skills: [
    { label: "Languages", value: "Python, SQL, Java, JavaScript" },
    { label: "Data & Analytics", value: "PostgreSQL, MySQL, pandas, NumPy, EDA, Statistical Analysis" },
    { label: "AI & Machine Learning", value: "scikit-learn, LLMs, RAG, LangChain, Prompt Engineering" },
    { label: "Visualization & Tools", value: "Power BI, Matplotlib, Git, GitHub, Docker" },
  ],
  extras: [
    { heading: "Publications", lines: ["Review of LLM-based Question Generation for Engineering Courses – Conference Proceedings (2025)."] },
    { heading: "Certifications", lines: ["Google Data Analytics Professional Certificate (Coursera)", "Microsoft Certified: Azure Fundamentals"] },
    { heading: "Achievements", lines: ["Finalist, Smart India Hackathon 2024 (top 5 of 120 teams in the nodal centre)."] },
  ],
  order: [...CLASSIC_ORDER],
  template: "classic",
  font: "sans",
});

/** Plain text of a résumé, for the ATS checker. */
export function resumeToText(r: ResumeData): string {
  const entry = (e: ResumeEntry) => [e.title, e.org, e.location, e.period, e.extra, ...e.bullets].filter(Boolean).join("\n");
  return [
    r.name,
    r.headline,
    [r.email, r.phone, r.location, ...r.links.map((l) => l.url)].filter(Boolean).join(" | "),
    r.summary,
    "Education",
    ...r.education.map(entry),
    "Experience",
    ...r.experience.map(entry),
    "Projects",
    ...r.projects.map(entry),
    "Skills",
    ...r.skills.map((s) => `${s.label}: ${s.value}`),
    ...r.extras.flatMap((x) => [x.heading, ...x.lines]),
  ]
    .filter((l) => l && l.trim())
    .join("\n");
}
