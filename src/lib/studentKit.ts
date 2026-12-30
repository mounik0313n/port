// The Student Kit: free tools that run entirely in the visitor's browser.
// This registry drives the hub page, every tool page, the sitemap, llms.txt,
// the structured data and the share images, so a tool is added in one place.

export type KitGroup = "Placements" | "Semester" | "Projects & research";
export const KIT_GROUPS: { id: KitGroup; blurb: string }[] = [
  { id: "Placements", blurb: "Get shortlisted: résumé, keywords, cover letter and a plan." },
  { id: "Semester", blurb: "Grades, attendance and focus, with your college's rules." },
  { id: "Projects & research", blurb: "Reports, papers and capstones: diagrams, PDFs, citations, originality." },
];

export type KitTool = {
  slug: string;
  group: KitGroup;
  name: string;
  /** One line for cards. */
  short: string;
  /** Page title (under ~60 characters with the site name cut off). */
  seoTitle: string;
  /** Meta description, about 150 characters. */
  seoDescription: string;
  /** The first paragraph on the page: a direct answer to "what is this and how do I use it". */
  lead: string;
  keywords: string[];
  /** schema.org applicationCategory. */
  category: string;
  steps: string[];
  faq: { q: string; a: string }[];
  /** Shown under the tool: what it cannot promise. The full text is on /disclaimer. */
  disclaimer: string;
};

export const KIT_TOOLS: KitTool[] = [
  {
    slug: "resume-builder",
    group: "Placements",
    name: "Résumé Builder",
    short: "ATS-friendly one-column résumé with a live preview and PDF export.",
    seoTitle: "Free ATS Résumé Builder for Students (No Sign-up)",
    seoDescription: "Build an ATS-friendly résumé in minutes. Live preview, free PDF download, no sign-up, no watermark. Your data stays in your browser.",
    lead: "Fill in your details on the left and the résumé updates on the right. Click Download PDF and choose \"Save as PDF\" to get a clean, one-column file that applicant tracking systems (ATS) can read. There is no sign-up and no watermark, and everything is saved only in this browser.",
    keywords: ["free resume builder", "ATS resume builder", "resume maker for students", "fresher resume", "resume PDF no watermark", "resume builder no sign up"],
    category: "BusinessApplication",
    steps: [
      "Start from the sample or a blank résumé.",
      "Fill in contact details, a two-line summary, education, experience, projects and skills.",
      "Write each bullet as action + what you did + result, with a number where you can.",
      "Click Download PDF, choose Save as PDF, and keep margins at Default.",
      "Export a JSON backup if you want to edit it on another device.",
    ],
    faq: [
      { q: "Is this résumé builder really free?", a: "Yes. There is no sign-up, no paywall at download and no watermark. The PDF comes from your browser's own print dialog." },
      { q: "Is the résumé ATS-friendly?", a: "Yes. It uses one column, standard section headings, real text (not images) and no tables or icons, which is the layout ATS parsers read most reliably." },
      { q: "Where is my data stored?", a: "Only in your browser's local storage on this device. Nothing is uploaded. Use Export JSON to keep a backup or move it to another device." },
      { q: "How long should a fresher's résumé be?", a: "One page. Put education and projects first if you have little work experience, and keep each bullet to one or two lines." },
    ],
    disclaimer: "You are responsible for everything on your résumé being true. A clean layout helps ATS software read it, but no résumé builder can guarantee a shortlist, an interview or a job.",
  },
  {
    slug: "ats-checker",
    group: "Placements",
    name: "ATS Keyword Checker",
    short: "Paste a job description and your résumé to see the keywords you are missing.",
    seoTitle: "Free ATS Résumé Keyword Checker vs Job Description",
    seoDescription: "Compare your résumé with a job description: match score, missing keywords and quick checks for contact details, numbers and length. Free, private.",
    lead: "Paste the job description and your résumé text. The checker pulls the skills and terms the job asks for, shows which ones your résumé already has and which are missing, and runs quick checks recruiters care about. It runs in your browser; nothing is sent anywhere.",
    keywords: ["ATS checker", "resume keyword checker", "resume vs job description", "ATS score free", "resume match score"],
    category: "BusinessApplication",
    steps: [
      "Paste the full job description into the first box.",
      "Paste your résumé text, or load it from the Résumé Builder.",
      "Read the match score and the missing keywords.",
      "Add the missing skills you genuinely have, in context, to your bullets and skills line.",
    ],
    faq: [
      { q: "How is the match score worked out?", a: "It is the share of the job description's key terms (skills, tools and repeated phrases) that also appear in your résumé. Skills from a built-in list of common tech and business terms count double." },
      { q: "Should I aim for 100%?", a: "No. Aim to cover the must-have skills you really have. Stuffing keywords you can't back up hurts you in the interview." },
      { q: "Is my résumé uploaded?", a: "No. The comparison runs in your browser and nothing is stored on a server." },
    ],
    disclaimer: "This is a keyword comparison, not a real applicant tracking system. Companies use different ATS software and settings, so a high match here does not guarantee your résumé passes theirs, and a low one does not mean it fails.",
  },
  {
    slug: "cgpa-calculator",
    group: "Semester",
    name: "CGPA Calculator",
    short: "SGPA, CGPA and percentage with your university's own grades and formula.",
    seoTitle: "SGPA & CGPA Calculator with Percentage Conversion",
    seoDescription: "SGPA, CGPA and CGPA-to-percentage with your university's grade scale and formula: VTU, Anna, JNTUH, Mumbai, SPPU, KTU, DU, LPU and more. Sources shown.",
    lead: "SGPA is the credit-weighted average of your grade points in one semester: add credits × grade point for each subject and divide by total credits. CGPA does the same across semesters, weighting each SGPA by that semester's credits. Pick your university first: its grade letters, points and CGPA-to-percentage formula load automatically, with the source we found it in. Rules change by regulation year, so your grade card always wins.",
    keywords: ["CGPA calculator", "SGPA calculator", "CGPA to percentage", "SGPA to CGPA", "VTU CGPA to percentage", "JNTUH CGPA to percentage", "Mumbai University CGPA to percentage", "target CGPA calculator"],
    category: "EducationalApplication",
    steps: [
      "Pick your university or board; its grade table and formula load (edit them if your grade card differs).",
      "SGPA tab: add each subject's credits and grade.",
      "CGPA tab: add each semester's SGPA and credits, or carry over the SGPA you just worked out.",
      "Check the percentage under your regulation year's formula; open Show working to see every step.",
      "Target planner: see the SGPA you need in the remaining semesters to finish at your target CGPA.",
    ],
    faq: [
      { q: "How do I calculate SGPA?", a: "SGPA = Σ(credits × grade points) ÷ Σ credits for that semester. For example, 4 credits at 9 and 3 credits at 8 gives (36 + 24) ÷ 7 = 8.57." },
      { q: "How do I convert CGPA to percentage?", a: "Use your own university's rule; there is no national formula in India. Examples we found: CBSE CGPA × 9.5; Anna University, KTU (since 2023) and LPU CGPA × 10; JNTUH (CGPA − 0.5) × 10; Mumbai University 7.1 × CGPA + 11; VTU (CGPA − 0.75) × 10 for the 2015–2018 schemes. Each preset links its source." },
      { q: "Why is my university's percentage different from CGPA × 10?", a: "Universities set their own conversion, and many changed it with a new regulation year (for example KTU in 2023, AKTU's revised ordinance, VTU's 2021 scheme, JNTUK's R23). Pick your regulation year's formula, and use the conversion certificate from your university for official applications." },
      { q: "Is CGPA the average of SGPAs?", a: "Only if every semester has the same credits. Otherwise it is the credit-weighted average, which this calculator uses." },
      { q: "What SGPA do I need to reach my target CGPA?", a: "Needed SGPA = (target × total credits − current CGPA × credits done) ÷ credits remaining. If it is above 10, the target is out of reach; the planner tells you the best CGPA still possible." },
    ],
    disclaimer: "Results are estimates. Grading, credit and CGPA-to-percentage rules differ by university, regulation year and even department, and they change. Use your official grade card or your exam cell's figure on any form, application or certificate.",
  },
  {
    slug: "attendance-calculator",
    group: "Semester",
    name: "Attendance Calculator",
    short: "Classes you can skip or must attend, by subject, with your college's minimum.",
    seoTitle: "Attendance Calculator: Classes to Attend or Skip for 75%",
    seoDescription: "Attendance by subject or overall, with your university's minimum (75%, VTU 85%, DU 66.67%) and condonation band: how many classes to attend or can skip.",
    lead: "Pick your university to load its minimum attendance and condonation rule (75% at most colleges, 85% per subject at VTU, 66.67% at Delhi University), then enter classes attended and held. If you are above the line, you see how many classes you can miss; if you are below, how many you must attend in a row. Use Subject-wise when your college counts each subject separately.",
    keywords: ["attendance calculator", "75 percent attendance calculator", "bunk calculator", "how many classes can I skip", "subject wise attendance calculator", "attendance condonation"],
    category: "EducationalApplication",
    steps: [
      "Pick your university or board; its minimum attendance loads as the target.",
      "Overall: enter classes attended and held so far, and optionally the classes left this semester.",
      "Subject-wise: add each subject's attended and held classes to spot the one below the line.",
      "Use Mark today after each class to keep the numbers current.",
    ],
    faq: [
      { q: "How do I calculate attendance percentage?", a: "Attendance % = classes attended ÷ classes held × 100. For example, 45 of 60 is 75%." },
      { q: "How many classes must I attend to reach 75%?", a: "Attend x more in a row, where x = (0.75 × held − attended) ÷ 0.25, rounded up. At 40 of 60, that is (45 − 40) ÷ 0.25 = 20 classes." },
      { q: "How many classes can I skip and stay above 75%?", a: "You can miss y classes, where y = attended ÷ 0.75 − held, rounded down. At 54 of 60, that is 72 − 60 = 12 classes." },
      { q: "Is 75% attendance compulsory everywhere?", a: "No. 75% was the UGC 2003 norm and is still common, but since the UGC 2025 regulations each institution sets its own minimum: VTU asks 85% per course, Delhi University 66.67%, and many colleges count each subject separately. Your college's regulation decides." },
      { q: "What is attendance condonation?", a: "A one-time relaxation for a shortfall, usually for medical reasons and sometimes with a fee. For example, JNTUH can condone 65–75% through the College Academic Committee, and VTU's Vice-Chancellor can condone up to 10%. Below the condonation floor, you usually repeat the course or semester." },
    ],
    disclaimer: "Results are estimates. Attendance rules (minimum percentage, per-subject or aggregate, condonation, medical leave) are set by your university and college and can change. Your college's own attendance record and rules are what count.",
  },
  {
    slug: "cover-letter",
    group: "Placements",
    name: "Cover Letter Builder",
    short: "A short, specific cover letter for internships and fresher roles.",
    seoTitle: "Free Cover Letter Builder for Internships & Freshers",
    seoDescription: "Write a short, specific cover letter for an internship or fresher job in minutes. Fill in the role, company and one project; copy or save as PDF.",
    lead: "A good cover letter is short: why this company, one piece of proof that you can do the job, and a clear ask. Fill in the fields and the letter writes itself in that shape; edit any line, then copy it or save it as a PDF. Your name and contact details come from the Résumé Builder if you have used it.",
    keywords: ["cover letter builder", "cover letter for internship", "fresher cover letter", "cover letter generator free"],
    category: "BusinessApplication",
    steps: [
      "Enter the role, company and, if you know it, the hiring manager's name.",
      "Add why this company, in one specific sentence.",
      "Add one project or result that matches the role, with a number.",
      "Pick a tone, review the letter, then copy it or save it as a PDF.",
    ],
    faq: [
      { q: "How long should a cover letter be?", a: "Under 250 words, in three or four short paragraphs. Recruiters skim, so lead with your strongest proof." },
      { q: "Do I need a cover letter for an internship?", a: "Often it is optional, but a short, specific one helps when many applicants have similar résumés." },
    ],
    disclaimer: "The template is a starting point. Edit it so every line is true and written in your own words, and check the company's name and role before you send it.",
  },
  {
    slug: "study-timer",
    group: "Semester",
    name: "Study Timer",
    short: "Pomodoro focus timer with breaks, a session count and a soft chime.",
    seoTitle: "Pomodoro Study Timer: 25/5 Focus Timer Online",
    seoDescription: "Free Pomodoro study timer: 25-minute focus blocks, short and long breaks, a session counter and a chime. Runs in your browser, no account.",
    lead: "The Pomodoro method is 25 minutes of focused work, then a 5-minute break, with a longer break after four rounds. Press Start, put your phone away, and the timer chimes when it is time to switch. You can change every length, and today's sessions are counted on this device.",
    keywords: ["pomodoro timer", "study timer", "focus timer online", "25 5 timer", "pomodoro for students"],
    category: "EducationalApplication",
    steps: [
      "Pick focus and break lengths (25 and 5 minutes by default).",
      "Write what you will work on, then press Start.",
      "Take the break when the chime plays; every fourth break is longer.",
    ],
    faq: [
      { q: "What is the Pomodoro technique?", a: "A time-management method: work in focused blocks (usually 25 minutes) separated by short breaks, with a longer break after every four blocks." },
      { q: "Does the timer keep running in another tab?", a: "Yes. It tracks the real end time, so it stays accurate even if the browser slows background tabs, and the tab title shows the time left." },
    ],
    disclaimer: "A study aid only. Take breaks, sleep and look after your health; no timer replaces that.",
  },
  {
    slug: "roadmap-maker",
    group: "Placements",
    name: "Roadmap Maker",
    short: "A week-by-week learning plan for your target role, with projects and checkpoints.",
    seoTitle: "Career Roadmap Maker: Week-by-Week Plan for Students",
    seoDescription: "Pick a target role and your hours per week; get a dated, week-by-week roadmap with skills, projects and checkpoints. Edit, tick off and print it. Free.",
    lead: "Choose a goal (data analyst, AI engineer, web developer, placement prep and more), your current level and how many hours a week you can really give. You get a dated, week-by-week plan with what to learn, what to build and how to check you learned it. Edit any week, tick weeks off, and print it or save it as a PDF.",
    keywords: ["roadmap maker", "learning roadmap generator", "data analyst roadmap", "AI engineer roadmap", "placement preparation plan", "study plan generator"],
    category: "EducationalApplication",
    steps: [
      "Pick a target role or start from a blank roadmap.",
      "Set your level, start date and honest hours per week.",
      "Review the weeks: each has topics, one thing to build and a checkpoint.",
      "Edit, reorder or add weeks, then tick them off as you go.",
      "Print or save as PDF and pin it where you study.",
    ],
    faq: [
      { q: "How long does it take to become job-ready?", a: "It depends on your starting point and hours. At 10 hours a week, most entry-level data or web roadmaps here take 5 to 7 months; doubling the hours roughly halves it. The roadmap recalculates as you change the hours." },
      { q: "Are these roadmaps official?", a: "No. They are practical plans based on what entry-level job descriptions commonly ask for. Check a few real job posts for your target role and adjust the weeks." },
      { q: "Why does every week have something to build?", a: "Recruiters shortlist on proof. A small project or write-up each week turns learning into portfolio items you can put on your résumé." },
    ],
    disclaimer: "Roadmaps and hour estimates are general guidance from one engineer's experience, not a guarantee of a job, an internship or a salary. Adjust them to your syllabus, your goals and the jobs you are applying for.",
  },
  {
    slug: "pdf-merger",
    group: "Projects & research",
    name: "PDF Merger",
    short: "Merge PDFs, reorder or drop pages, all inside your browser.",
    seoTitle: "Merge PDF Files Free and Privately (No Upload)",
    seoDescription: "Combine PDFs into one file in your browser: drag to reorder files, pick page ranges, remove pages. Files never leave your device. Free, no watermark.",
    lead: "Add your PDFs, drag them into order, choose page ranges if you only need some pages, and click Merge. The new PDF is built on your own device, so certificates, mark sheets and reports are never uploaded anywhere. There is no watermark and no file limit beyond your device's memory.",
    keywords: ["merge pdf", "pdf merger free", "combine pdf files", "merge pdf without uploading", "pdf merge offline"],
    category: "UtilitiesApplication",
    steps: [
      "Click Add PDFs or drop files onto the box.",
      "Drag files to reorder them; set page ranges like 1-3, 5 if needed.",
      "Click Merge and download the combined PDF.",
    ],
    faq: [
      { q: "Are my PDFs uploaded?", a: "No. The merge runs in your browser with JavaScript; the files never leave your device. You can even disconnect from the internet after the page loads." },
      { q: "Why won't a PDF open?", a: "Password-protected or damaged PDFs can't be merged. Remove the password in a PDF reader you trust (if you are allowed to) and try again." },
    ],
    disclaimer: "Files are processed on your device. Keep your original files, check the merged PDF before you submit it, and make sure you have the right to combine the documents you use.",
  },
  {
    slug: "flowchart-maker",
    group: "Projects & research",
    name: "Flowchart Maker",
    short: "Type steps, get a clean flowchart or architecture diagram; export SVG or PNG.",
    seoTitle: "Free Flowchart Maker from Text (Export PNG/SVG)",
    seoDescription: "Write simple text and get a neat flowchart, architecture or sequence diagram for your project report. Templates included; export SVG or PNG. Free, no sign-up.",
    lead: "Write your process as simple text, one step per line, and the flowchart draws itself. Start from a template (algorithm, project architecture, data pipeline, login flow, research method) and export a crisp SVG or PNG for your report, slides or paper. It uses Mermaid syntax, the same text format GitHub and many docs tools render.",
    keywords: ["flowchart maker", "flowchart from text", "architecture diagram maker", "mermaid editor online", "project report diagram"],
    category: "DesignApplication",
    steps: [
      "Pick a template or start blank.",
      "Edit the text: one connection per line, like A --> B.",
      "Check the live preview; switch direction (top-down or left-right).",
      "Export PNG for Word and slides, or SVG for sharp printing.",
    ],
    faq: [
      { q: "Do I need to learn a language?", a: "Only a few patterns: A --> B draws an arrow, A{Question?} draws a decision, and -->|yes| labels an arrow. The templates show each one." },
      { q: "Can I use the diagrams in my project report?", a: "Yes. They are yours. Export PNG for Word or Google Docs, or SVG if your report or paper needs vector images." },
    ],
    disclaimer: "Check every diagram against your own logic before you submit it. The tool draws what you write; it does not check that your algorithm or process is correct.",
  },
  {
    slug: "similarity-checker",
    group: "Projects & research",
    name: "Similarity Checker",
    short: "Compare your draft with sources you paste and see every overlapping phrase.",
    seoTitle: "Text Similarity Checker: Compare Draft vs Sources",
    seoDescription: "Paste your draft and the sources you used; see a similarity percentage per source and every copied phrase highlighted, so you can quote or rewrite. Private.",
    lead: "Paste your draft and the sources you read (papers, websites, a friend's report). The checker finds every run of matching words, highlights them in your draft and gives a similarity percentage per source, so you can quote and cite, or rewrite in your own words. Be clear on what it is not: it does not search the internet or a database like Turnitin; it only compares the texts you give it.",
    keywords: ["plagiarism checker", "similarity checker", "compare two texts", "check copied text", "paraphrase check"],
    category: "EducationalApplication",
    steps: [
      "Paste your draft.",
      "Add each source you used as a separate box, with a name.",
      "Read the per-source percentage and the highlighted phrases.",
      "For each highlight: put it in quotes with a citation, or rewrite it in your own words.",
    ],
    faq: [
      { q: "Is this a Turnitin replacement?", a: "No. Turnitin and iThenticate compare against billions of web pages, papers and past submissions. This tool only compares your draft with sources you paste. Use it to catch accidental copying from what you read; ask your institution for the official check." },
      { q: "What similarity percentage is acceptable?", a: "It depends on your institution and journal. Many Indian universities follow the UGC 2018 plagiarism regulations, where up to 10% similarity carries no penalty; journals often expect under 15–20% excluding references. Quoted and cited text is not plagiarism, but it still counts in raw scores." },
      { q: "Is my text uploaded?", a: "No. The comparison runs in your browser." },
    ],
    disclaimer: "This only compares the texts you paste into it with each other. It is not Turnitin, iThenticate or any official plagiarism check, it does not search the internet or journals, and its score is not accepted by universities or publishers. Use it to find passages to rewrite and cite, never as proof of originality.",
  },
  {
    slug: "citation-generator",
    group: "Projects & research",
    name: "Citation Generator",
    short: "APA, IEEE, MLA and Harvard references from a DOI or the details you type.",
    seoTitle: "Citation Generator: APA 7, IEEE, MLA, Harvard",
    seoDescription: "Make references in APA 7, IEEE, MLA 9 or Harvard. Paste a DOI to fill details automatically, or type them for books, chapters, papers and websites. Free.",
    lead: "Paste a DOI to fill in the details automatically, or type them for a journal article, conference paper, book, book chapter or web page. Pick APA 7, IEEE, MLA 9 or Harvard and copy the formatted reference. Keep a reference list for your report, sorted the way the style expects.",
    keywords: ["citation generator", "IEEE reference generator", "APA citation generator", "DOI to citation", "reference maker for project report"],
    category: "EducationalApplication",
    steps: [
      "Paste a DOI and click Fetch, or choose a source type and fill in the fields.",
      "Choose the style your department or journal asks for.",
      "Add the reference to your list and copy the whole list into your report.",
    ],
    faq: [
      { q: "Which citation style should I use?", a: "Use the one your department, guide or journal names. Engineering and computer science reports in India usually use IEEE; management and social sciences often use APA." },
      { q: "Where does the DOI lookup come from?", a: "From Crossref, the public registry that issues most DOIs. Only the DOI you type is sent to Crossref; always check the result against the paper." },
    ],
    disclaimer: "Always check generated references against the official style guide (IEEE, APA, Harvard and so on) and your institution's or publisher's rules. DOI lookups depend on Crossref's records, which can be incomplete or wrong.",
  },
];

export const findTool = (slug: string) => KIT_TOOLS.find((t) => t.slug === slug);

/** Keys in localStorage shared between tools. */
export const STORAGE = {
  resume: "kit.resume.v1",
  ats: "kit.ats.v1",
  cgpa: "kit.cgpa.v1",
  attendance: "kit.attendance.v1",
  cover: "kit.cover.v1",
  timer: "kit.timer.v1",
  roadmap: "kit.roadmap.v1",
  flowchart: "kit.flowchart.v1",
  similarity: "kit.similarity.v1",
  citations: "kit.citations.v1",
  university: "kit.university.v1",
} as const;
