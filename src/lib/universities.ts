// University and board presets for the CGPA and Attendance calculators.
//
// Every rule here was looked up in Dec 2026. "official" means we found it in the
// institution's own regulation, circular or website (sometimes as a copy hosted
// elsewhere); "secondary" means only calculator sites, news or college pages
// repeat it. Rules change by regulation year, so each preset keeps its sources
// and the UI always tells students to check their own grade card.

export type Confidence = "official" | "secondary";

export type Formula = {
  id: string;
  /** Short label for the select, e.g. "R22: (CGPA − 0.5) × 10". */
  label: string;
  /** How it is worked out, in words. */
  text: string;
  /** null when there is no CGPA formula (percentage comes from marks). */
  fn: ((cgpa: number) => number) | null;
  confidence: Confidence;
};

export type Grade = { grade: string; points: number };

export type Preset = {
  id: string;
  short: string;
  full: string;
  group: "Boards & general" | "State universities" | "Private & deemed" | "National institutes" | "Other";
  grades: Grade[];
  /** Lowest passing grade point. */
  passPoint: number;
  formulas: Formula[];
  /** Anything non-standard about SGPA/CGPA, e.g. how failed subjects count. */
  gpaNote?: string;
  attendance: {
    min: number;
    /** true when the minimum applies to each subject, not the aggregate. */
    perSubject?: boolean;
    /** Lowest attendance that can still be condoned (if a rule exists). */
    condonationMin?: number;
    rule: string;
    confidence: Confidence;
  };
  sources: { label: string; url: string }[];
  confidence: Confidence;
  checked: "2026-12";
};

// ---- Grade scales -------------------------------------------------------------

const g = (pairs: [string, number][]): Grade[] => pairs.map(([grade, points]) => ({ grade, points }));

/** UGC CBCS / AICTE style 10-point scale. */
const UGC10 = g([["O", 10], ["A+", 9], ["A", 8], ["B+", 7], ["B", 6], ["C", 5], ["P", 4], ["F", 0]]);

// ---- Formula helpers ------------------------------------------------------------

const times = (k: number, confidence: Confidence, label?: string): Formula => ({
  id: `x${k}`,
  label: label ?? `CGPA × ${k}`,
  text: `Percentage = CGPA × ${k}`,
  fn: (c) => c * k,
  confidence,
});

const minus = (d: number, confidence: Confidence, label?: string): Formula => ({
  id: `m${d}`,
  label: label ?? `(CGPA − ${d}) × 10`,
  text: `Percentage = (CGPA − ${d}) × 10`,
  fn: (c) => (c - d) * 10,
  confidence,
});

// SPPU Circular 332/2020: one straight line per grade band.
const sppuBands: [number, (c: number) => number, string][] = [
  [9.5, (c) => 20 * c - 100, "9.50–10: 20 × CGPA − 100"],
  [8.25, (c) => 12 * c - 25, "8.25–9.49: 12 × CGPA − 25"],
  [6.75, (c) => 10 * c - 7.5, "6.75–8.24: 10 × CGPA − 7.5"],
  [5.75, (c) => 5 * c + 26.25, "5.75–6.74: 5 × CGPA + 26.25"],
  [4.75, (c) => 10 * c - 2.5, "4.75–5.74: 10 × CGPA − 2.5"],
  [4.0, (c) => 6.6 * c + 13.6, "4.00–4.74: 6.6 × CGPA + 13.6"],
];

const GENERIC_ATTENDANCE = {
  min: 75,
  rule: "75% is the usual minimum in Indian colleges (it was the UGC 2003 norm; since the UGC 2025 regulations each institution sets its own). Check your college's rule.",
  confidence: "secondary" as Confidence,
};

// ---- Presets ---------------------------------------------------------------------

export const PRESETS: Preset[] = [
  {
    id: "generic",
    short: "Generic 10-point",
    full: "Generic 10-point scale (UGC CBCS / AICTE style)",
    group: "Boards & general",
    grades: UGC10,
    passPoint: 4,
    formulas: [
      times(10, "secondary", "CGPA × 10 (common practice)"),
      times(9.5, "secondary", "CGPA × 9.5 (CBSE-style)"),
    ],
    gpaNote: "There is no national CGPA-to-percentage formula in India. CGPA × 10 is the most common convention; use your university's own rule when it has one.",
    attendance: GENERIC_ATTENDANCE,
    sources: [
      { label: "UGC attendance rules explained (LawBhoomi)", url: "https://lawbhoomi.com/can-a-university-stop-a-student-from-appearing-in-exams-due-to-low-attendance/" },
      { label: "AICTE on the 75% rule (The Quint)", url: "https://www.thequint.com/news/education/aicte-not-issued-circular-scrapping-75-attendance-rule" },
    ],
    confidence: "secondary",
    checked: "2026-12",
  },
  {
    id: "cbse",
    short: "CBSE Class X",
    full: "CBSE Class IX–X (CGPA mark sheets, up to 2017)",
    group: "Boards & general",
    grades: g([["A1", 10], ["A2", 9], ["B1", 8], ["B2", 7], ["C1", 6], ["C2", 5], ["D", 4], ["E1", 0], ["E2", 0]]),
    passPoint: 4,
    formulas: [{ ...times(9.5, "official"), text: "Indicative percentage = CGPA × 9.5 (CBSE's own wording). Subject-wise: grade point × 9.5." }],
    gpaNote: "CBSE's CGPA is the plain average of the grade points of the five main subjects (no credits). Enter each subject with 1 credit.",
    attendance: { min: 75, rule: "CBSE requires 75% attendance to appear in board exams; the regional office can condone shortfalls for medical and similar reasons.", confidence: "secondary" },
    sources: [{ label: "CBSE 9.5 × CGPA, quoted from the CBSE website (BYJU'S)", url: "https://byjus.com/cbse/cgpa-to-percentage" }],
    confidence: "official",
    checked: "2026-12",
  },
  {
    id: "vtu",
    short: "VTU",
    full: "Visvesvaraya Technological University (Karnataka)",
    group: "State universities",
    grades: UGC10,
    passPoint: 4,
    formulas: [
      times(10, "secondary", "2021/2022 schemes: CGPA × 10"),
      minus(0.75, "secondary", "2015/2017/2018 schemes: (CGPA − 0.75) × 10"),
    ],
    gpaNote: "The 2021 and 2022 regulations reportedly give no conversion formula; × 10 is what is commonly accepted. For jobs or study abroad, request VTU's conversion certificate.",
    attendance: {
      min: 85,
      perSubject: true,
      condonationMin: 75,
      rule: "85% in each course (theory and lab separately), not an aggregate. The Vice-Chancellor can condone up to 10% (down to 75%) on the Principal's recommendation; otherwise NSAR blocks the exam.",
      confidence: "secondary",
    },
    sources: [
      { label: "VTU formula by scheme (Jain University)", url: "https://www.jainuniversity.ac.in/resources/calculator/vtu-cgpa-to-percentage-calculator" },
      { label: "VTU attendance rules summary", url: "https://results-scrapper.vercel.app/articles/vtu-attendance-rules" },
      { label: "VTU attendance circular (JSSATE)", url: "https://www.jssateb.ac.in/assets/Circular%20on%20Attendance%20and%20CIE%20Marks_Sept.%202023.pdf" },
    ],
    confidence: "secondary",
    checked: "2026-12",
  },
  {
    id: "anna",
    short: "Anna University",
    full: "Anna University and affiliated colleges (Tamil Nadu), Regulations 2021",
    group: "State universities",
    grades: g([["O", 10], ["A+", 9], ["A", 8], ["B+", 7], ["B", 6], ["C", 5], ["U", 0]]),
    passPoint: 5,
    formulas: [{ ...times(10, "official"), text: "Percentage of marks = CGPA × 10 (Regulations 2021, clause 15.5.3; the same for R2015–R2019 in University Departments)." }],
    gpaNote: "U (reappearance), SA (shortage of attendance) and W (withdrawal) grades are not counted in GPA until the course is passed.",
    attendance: {
      min: 75,
      perSubject: true,
      condonationMin: 65,
      rule: "75% in each course. Between 65% and 74%, students with medical reasons (e.g. hospitalisation) can apply for condonation; below that the course is repeated.",
      confidence: "secondary",
    },
    sources: [
      { label: "Clause 15.5.3 as quoted (talentd)", url: "https://www.talentd.in/cgpa-to-percentage/anna-university" },
      { label: "Anna University R2023 regulations (official)", url: "https://cac.annauniv.edu/udregulations/R2023/B.%20Plan.%20R%202023-Rev2024.pdf" },
      { label: "Attendance clause in an affiliated R2021 regulation (PSG)", url: "https://amcsregulations.psgtech.ac.in/regulation/bsccsd/2021/bsccsd_regulation_2021.pdf" },
    ],
    confidence: "official",
    checked: "2026-12",
  },
  {
    id: "jntuh",
    short: "JNTUH",
    full: "JNTU Hyderabad (R18 / R22)",
    group: "State universities",
    grades: g([["O", 10], ["A+", 9], ["A", 8], ["B+", 7], ["B", 6], ["C", 5], ["F", 0], ["Ab", 0]]),
    passPoint: 5,
    formulas: [{ ...minus(0.5, "official"), text: "% of marks = (final CGPA − 0.5) × 10 (R18 and R22 academic regulations)." }],
    attendance: {
      min: 75,
      condonationMin: 65,
      rule: "75% in aggregate of all subjects. The College Academic Committee can condone 65–75% once per semester with a fee; below 65% is never condoned.",
      confidence: "official",
    },
    sources: [{ label: "JNTUH R22 B.Tech academic regulations (official)", url: "https://jntuh.ac.in/uploads/academics/R22B.Tech.AcademicRegulations.pdf" }],
    confidence: "official",
    checked: "2026-12",
  },
  {
    id: "jntuk",
    short: "JNTUK",
    full: "JNTU Kakinada (R16–R23)",
    group: "State universities",
    grades: UGC10,
    passPoint: 4,
    formulas: [
      minus(0.75, "secondary", "R16 / R19 / R20: (CGPA − 0.75) × 10"),
      minus(0.5, "secondary", "R23: (CGPA − 0.5) × 10"),
    ],
    gpaNote: "Grade letters changed between regulations; edit the grade table to match your memo.",
    attendance: { min: 75, condonationMin: 65, rule: "75% in aggregate; 65–75% can usually be condoned with a fee (JNTU pattern). Check your regulation.", confidence: "secondary" },
    sources: [
      { label: "JNTUK formula by regulation (talentd)", url: "https://www.talentd.in/cgpa-to-percentage/jntuk" },
      { label: "JNTUK conversion certificate sample", url: "https://www.slideshare.net/slideshow/cgpa-to-percentage-certificatepdf/251862822" },
    ],
    confidence: "secondary",
    checked: "2026-12",
  },
  {
    id: "jntua",
    short: "JNTUA",
    full: "JNTU Anantapur (R15–R23)",
    group: "State universities",
    grades: UGC10,
    passPoint: 4,
    formulas: [
      minus(0.5, "secondary", "R23: (CGPA − 0.5) × 10"),
      { id: "marks", label: "R15–R20: from marks, no formula", text: "For R15–R20 the university's 2021 letter says no CGPA formula is used: the percentage is worked out from the marks on your memos.", fn: null, confidence: "official" },
    ],
    attendance: { min: 75, condonationMin: 65, rule: "75% in aggregate; 65–75% can usually be condoned with a fee (JNTU pattern). Check your regulation.", confidence: "secondary" },
    sources: [
      { label: "JNTUA CGPA letter, 2021 (official)", url: "https://www.jntua.ac.in/wp-content/uploads/2021/09/CGPA-letter-.pdf" },
      { label: "JNTUA R23 formula (talentd)", url: "https://www.talentd.in/cgpa-to-percentage/jntua" },
    ],
    confidence: "secondary",
    checked: "2026-12",
  },
  {
    id: "mumbai",
    short: "Mumbai University",
    full: "University of Mumbai (10-point CBCS)",
    group: "State universities",
    grades: g([["O", 10], ["A+", 9], ["A", 8], ["B+", 7], ["B", 6], ["C", 5], ["D", 4], ["F", 0]]),
    passPoint: 4,
    formulas: [
      {
        id: "mu71",
        label: "7.1 × CGPA + 11 (rounded up)",
        text: "Percentage = 7.1 × CGPA + 11, rounded up to the next whole number (2017 conversion circular). 10 CGPA ≈ 82%.",
        fn: (c) => Math.ceil(7.1 * c + 11),
        confidence: "official",
      },
    ],
    gpaNote: "Older 7-point grade cards use a different table; check the back of your marksheet.",
    attendance: GENERIC_ATTENDANCE,
    sources: [{ label: "University of Mumbai conversion circular, 2017 (copy)", url: "https://www.scribd.com/document/520001460/Conversion-Circular-2017" }],
    confidence: "official",
    checked: "2026-12",
  },
  {
    id: "sppu",
    short: "SPPU Pune",
    full: "Savitribai Phule Pune University (CBCS 2019 pattern)",
    group: "State universities",
    grades: UGC10,
    passPoint: 4,
    formulas: [
      {
        id: "sppu332",
        label: "Circular 332/2020 grade bands",
        text: `One formula per CGPA band: ${sppuBands.map((b) => b[2]).join("; ")}.`,
        fn: (c) => {
          for (const [min, f] of sppuBands) if (c >= min) return f(c);
          return c * 10; // below the pass band the circular gives no line
        },
        confidence: "secondary",
      },
    ],
    gpaNote: "Sources disagree on whether Circular 332/2020 covers every faculty (B.Arch used CGPA × 8.9). Confirm with your college's exam section.",
    attendance: GENERIC_ATTENDANCE,
    sources: [
      { label: "SPPU Circular 332/2020 bands (talentd)", url: "https://www.talentd.in/cgpa-to-percentage/sppu" },
      { label: "Circular 332 converter (exammint)", url: "https://academic.exammint.in/tools/sppu-circular-332-2020-converter" },
    ],
    confidence: "secondary",
    checked: "2026-12",
  },
  {
    id: "aktu",
    short: "AKTU",
    full: "Dr. A.P.J. Abdul Kalam Technical University (Uttar Pradesh)",
    group: "State universities",
    grades: g([["A+", 10], ["A", 9], ["B+", 8], ["B", 7], ["C", 6], ["D", 5], ["E", 4], ["F", 0]]),
    passPoint: 4,
    formulas: [
      times(10, "secondary", "Revised ordinance: CGPA × 10"),
      minus(0.75, "secondary", "Original 2018-19 ordinance: (CGPA − 0.75) × 10"),
    ],
    gpaNote: "Use the formula printed on your grade card; it depends on your ordinance year.",
    attendance: GENERIC_ATTENDANCE,
    sources: [{ label: "AKTU formula by ordinance (talentd)", url: "https://www.talentd.in/cgpa-to-percentage/aktu" }],
    confidence: "secondary",
    checked: "2026-12",
  },
  {
    id: "ktu",
    short: "KTU",
    full: "APJ Abdul Kalam Technological University (Kerala)",
    group: "State universities",
    grades: g([["O", 10], ["A+", 9], ["A", 8.5], ["B+", 8], ["B", 7], ["C", 6], ["P", 5], ["F", 0]]),
    passPoint: 5,
    formulas: [
      { ...times(10, "official", "Amended (2023 order): CGPA × 10"), text: "Percentage = 10 × CGPA (2019 and 2015 schemes, after the 2023 amendment)." },
      { id: "ktu-old", label: "2019 scheme, before 2023: 10 × CGPA − 2.5", text: "Percentage = 10 × CGPA − 2.5 (original R6.21; replaced in 2023).", fn: (c) => 10 * c - 2.5, confidence: "official" },
    ],
    attendance: {
      min: 75,
      perSubject: true,
      rule: "75% in each course to sit the end-semester exam. A limited medical relaxation (reportedly to 60%, for at most two semesters, with the Principal's approval) exists; check the current regulation.",
      confidence: "secondary",
    },
    sources: [
      { label: "KTU order revising the conversion, 2023 (official)", url: "https://ece.cet.ac.in/wp-content/uploads/2023/07/1584-2023-KTU_230701_195752.pdf" },
      { label: "KTU academic regulations 2019", url: "https://www.slideshare.net/slideshow/ktu-academic-regulations-2019/152180464" },
    ],
    confidence: "official",
    checked: "2026-12",
  },
  {
    id: "gtu",
    short: "GTU",
    full: "Gujarat Technological University",
    group: "State universities",
    grades: g([["AA", 10], ["AB", 9], ["BB", 8], ["BC", 7], ["CC", 6], ["CD", 5], ["DD", 4], ["FF", 0]]),
    passPoint: 4,
    formulas: [minus(0.5, "secondary")],
    gpaNote: "GTU calls the cumulative figure CPI or CGPA. 8.0 converts to 75%, not 80%.",
    attendance: GENERIC_ATTENDANCE,
    sources: [
      { label: "GTU formula (talentd)", url: "https://www.talentd.in/cgpa-to-percentage/gtu" },
      { label: "GTU formula with examples (edesy)", url: "https://edesy.in/blog/gtu-cgpa-to-percentage-formula" },
    ],
    confidence: "secondary",
    checked: "2026-12",
  },
  {
    id: "rgpv",
    short: "RGPV",
    full: "Rajiv Gandhi Proudyogiki Vishwavidyalaya (Madhya Pradesh)",
    group: "State universities",
    grades: g([["A+", 10], ["A", 9], ["B+", 8], ["B", 7], ["C+", 6], ["C", 5], ["D", 4], ["F", 0]]),
    passPoint: 4,
    formulas: [times(10, "secondary")],
    gpaNote: "RGPV issues a conversion certificate (Examination → Forms); use it for official applications.",
    attendance: GENERIC_ATTENDANCE,
    sources: [{ label: "RGPV conversion guide (edvoy)", url: "https://edvoy.com/articles/rgpv-cgpa-to-percentage" }],
    confidence: "secondary",
    checked: "2026-12",
  },
  {
    id: "makaut",
    short: "MAKAUT",
    full: "Maulana Abul Kalam Azad University of Technology (West Bengal, formerly WBUT)",
    group: "State universities",
    grades: g([["O", 10], ["E", 9], ["A", 8], ["B", 7], ["C", 6], ["D", 5], ["F", 0]]),
    passPoint: 5,
    formulas: [minus(0.75, "secondary")],
    gpaNote: "MAKAUT reports YGPA (year) and DGPA (degree); the formula is usually applied to DGPA.",
    attendance: GENERIC_ATTENDANCE,
    sources: [{ label: "MAKAUT formula (onlineresult)", url: "https://onlineresult.in/tools/cgpa-to-percentage-calculator/makaut" }],
    confidence: "secondary",
    checked: "2026-12",
  },
  {
    id: "du",
    short: "Delhi University",
    full: "University of Delhi (CBCS and UGCF/NEP)",
    group: "State universities",
    grades: UGC10,
    passPoint: 4,
    formulas: [
      { ...times(9.5, "official", "CBCS (admitted before 2022): CGPA × 9.5"), text: "Percentage = CGPA × 9.5, using the CGPA of all semesters (DU notification, 2018)." },
      times(10, "secondary", "UGCF / NEP (2022 onwards): CGPA × 10"),
    ],
    gpaNote: "Sources disagree on the UGCF/NEP formula; confirm with the DU Examination Branch.",
    attendance: {
      min: 66.67,
      rule: "66.67% attendance under Ordinance VII(2) to sit the exams; hundreds of students were barred in 2025–26.",
      confidence: "official",
    },
    sources: [
      { label: "DU's 9.5 rule (The Pioneer, 2018)", url: "https://www.dailypioneer.com/2018/delhi/new-rule-for-converting-cgpa.html" },
      { label: "DU formula by scheme (talentd)", url: "https://www.talentd.in/cgpa-to-percentage/delhi-university" },
      { label: "DU attendance (Tribune)", url: "https://www.tribuneindia.com/news/delhi/du-grants-one-time-attendance-relief-to-ugcf-2022-batch" },
    ],
    confidence: "official",
    checked: "2026-12",
  },
  {
    id: "osmania",
    short: "Osmania University",
    full: "Osmania University (Telangana)",
    group: "State universities",
    grades: UGC10,
    passPoint: 4,
    formulas: [times(10, "secondary")],
    attendance: { min: 75, condonationMin: 65, rule: "75% is enforced across Telangana higher education; condonation rules vary by programme.", confidence: "secondary" },
    sources: [{ label: "Osmania formula (onlineresult)", url: "https://onlineresult.in/tools/cgpa-to-percentage-calculator/osmania-university" }],
    confidence: "secondary",
    checked: "2026-12",
  },
  {
    id: "andhra",
    short: "Andhra University",
    full: "Andhra University (Visakhapatnam)",
    group: "State universities",
    grades: UGC10,
    passPoint: 4,
    formulas: [times(10, "secondary")],
    attendance: GENERIC_ATTENDANCE,
    sources: [{ label: "Andhra University formula (onlineresult)", url: "https://onlineresult.in/tools/cgpa-to-percentage-calculator/andhra-university" }],
    confidence: "secondary",
    checked: "2026-12",
  },
  {
    id: "calicut",
    short: "Calicut University",
    full: "University of Calicut (Kerala)",
    group: "State universities",
    grades: UGC10,
    passPoint: 4,
    formulas: [minus(0.75, "secondary")],
    gpaNote: "The older B.Tech 2009 scheme used a three-band formula; check your scheme and marksheet.",
    attendance: GENERIC_ATTENDANCE,
    sources: [
      { label: "Calicut formula (onlineresult)", url: "https://onlineresult.in/tools/cgpa-to-percentage-calculator/calicut-university" },
      { label: "2009 scheme bands (Careers360)", url: "https://www.careers360.com/question-how-to-convert-cgpa-to-percentage-in-calicut-university-btech-2009-scheme" },
    ],
    confidence: "secondary",
    checked: "2026-12",
  },
  {
    id: "lpu",
    short: "LPU",
    full: "Lovely Professional University (Punjab)",
    group: "Private & deemed",
    grades: g([["O", 10], ["A+", 9], ["A", 8], ["B+", 7], ["B", 6], ["C", 5], ["D", 4], ["E", 0]]),
    passPoint: 4,
    formulas: [{ ...times(10, "official"), text: "Percentage = CGPA × 10 (stated on LPU's own site)." }],
    attendance: { min: 75, rule: "75% is the common requirement; we could not find LPU's published attendance regulation, so check UMS.", confidence: "secondary" },
    sources: [{ label: "LPU: multiply CGPA by 10 (happenings.lpu.in)", url: "https://happenings.lpu.in/?p=32464" }],
    confidence: "official",
    checked: "2026-12",
  },
  {
    id: "vit",
    short: "VIT",
    full: "Vellore Institute of Technology (Vellore, Chennai, AP, Bhopal)",
    group: "Private & deemed",
    grades: g([["S", 10], ["A", 9], ["B", 8], ["C", 7], ["D", 6], ["E", 5], ["F", 0]]),
    passPoint: 5,
    formulas: [times(10, "secondary")],
    gpaNote: "VIT issues a conversion certificate through the student portal; use that for applications.",
    attendance: { min: 75, rule: "75% per course is required (Academic Regulations, section 8). Reports of an exemption for high CGPA are unverified.", confidence: "secondary" },
    sources: [
      { label: "VIT Academic Regulations 5.0", url: "https://chennai.vit.ac.in/files/Academic-Regulations-5.0.pdf" },
      { label: "VIT formula (edvoy)", url: "https://edvoy.com/articles/vit-cgpa-calculator/" },
    ],
    confidence: "secondary",
    checked: "2026-12",
  },
  {
    id: "srm",
    short: "SRM",
    full: "SRM Institute of Science and Technology",
    group: "Private & deemed",
    grades: g([["O", 10], ["A+", 9], ["A", 8], ["B+", 7], ["B", 6], ["C", 5], ["F", 0]]),
    passPoint: 5,
    formulas: [times(10, "secondary")],
    attendance: GENERIC_ATTENDANCE,
    sources: [{ label: "SRM formula (edvoy)", url: "https://edvoy.com/articles/srm-cgpa-to-percentage/" }],
    confidence: "secondary",
    checked: "2026-12",
  },
  {
    id: "manipal",
    short: "Manipal (MIT)",
    full: "Manipal Institute of Technology (MAHE)",
    group: "Private & deemed",
    grades: g([["A+", 10], ["A", 9], ["B", 8], ["C", 7], ["D", 6], ["E", 5], ["F", 0]]),
    passPoint: 5,
    formulas: [times(10, "secondary")],
    gpaNote: "From an MIT Manipal letter (2016/2018) for credit-based programmes; may not cover every MAHE institute.",
    attendance: GENERIC_ATTENDANCE,
    sources: [{ label: "MIT Manipal conversion letter (copy)", url: "https://www.scribd.com/document/666178687/CGPA-Conversion-Factor" }],
    confidence: "secondary",
    checked: "2026-12",
  },
  {
    id: "amity",
    short: "Amity",
    full: "Amity University",
    group: "Private & deemed",
    grades: g([["A+", 10], ["A", 9], ["B+", 8], ["B", 7], ["C+", 6], ["C", 5], ["D", 4], ["F", 0]]),
    passPoint: 4,
    formulas: [times(10, "secondary")],
    attendance: GENERIC_ATTENDANCE,
    sources: [{ label: "Amity formula (onlineresult)", url: "https://onlineresult.in/tools/cgpa-to-percentage-calculator/amity-university" }],
    confidence: "secondary",
    checked: "2026-12",
  },
  {
    id: "kiit",
    short: "KIIT",
    full: "Kalinga Institute of Industrial Technology",
    group: "Private & deemed",
    grades: g([["O", 10], ["E", 9], ["A", 8], ["B", 7], ["C", 6], ["D", 5], ["F", 0]]),
    passPoint: 5,
    formulas: [times(10, "secondary", "No published formula found: CGPA × 10 as an estimate")],
    gpaNote: "We found no published KIIT conversion rule (Dec 2026). Ask the examination cell for a conversion certificate.",
    attendance: GENERIC_ATTENDANCE,
    sources: [],
    confidence: "secondary",
    checked: "2026-12",
  },
  {
    id: "iit-nit",
    short: "IITs / NITs",
    full: "IITs, NITs and IISc (institute-specific)",
    group: "National institutes",
    grades: g([["AA", 10], ["AB", 9], ["BB", 8], ["BC", 7], ["CC", 6], ["CD", 5], ["DD", 4], ["FF", 0]]),
    passPoint: 4,
    formulas: [times(10, "secondary", "Notional: CPI × 10 (IIT Bombay, IIT Kanpur)")],
    gpaNote: "Most IITs say grades have no percentage equivalent but allow CPI × 10 notionally. Each IIT, NIT and IISc issues its own letter; grade letters differ (some use AP, EX, A, B…).",
    attendance: { min: 75, rule: "Usually 75–80% per course, set by each institute's Senate. Check your institute's regulations.", confidence: "secondary" },
    sources: [
      { label: "IIT Bombay notional ×10 (talentd)", url: "https://www.talentd.in/cgpa-to-percentage/iit-bombay" },
      { label: "IISc conversion notification (official)", url: "https://www.iisc.ac.in/wp-content/uploads/2021/10/IISc-CGPA-Percentage-Conversion-notification-signed.pdf" },
      { label: "NIT Kurukshetra attendance rules (official)", url: "https://nitkkr.ac.in/wp-content/uploads/2024/11/Revised-Attendance-Rules-as-per-UG-PG-Regulations-for-appearing-in-the-End-Semester-Examination-from-Academic-Year-2024-25-onwards.pdf" },
    ],
    confidence: "secondary",
    checked: "2026-12",
  },
  {
    id: "custom",
    short: "Custom",
    full: "Custom (my college isn't listed)",
    group: "Other",
    grades: UGC10,
    passPoint: 4,
    formulas: [times(10, "secondary", "CGPA × 10 (change below)")],
    gpaNote: "Edit the grade table and pick a custom multiplier to match your grade card.",
    attendance: { min: 75, rule: "Set your college's minimum in the target box.", confidence: "secondary" },
    sources: [],
    confidence: "secondary",
    checked: "2026-12",
  },
];

export const DEFAULT_PRESET = "generic";

export const findPreset = (id: string | undefined | null): Preset => PRESETS.find((p) => p.id === id) ?? PRESETS[0];

export const PRESET_GROUPS = ["Boards & general", "State universities", "Private & deemed", "National institutes", "Other"] as const;

export const DISCLAIMER =
  "Rules differ by university, regulation year (R18/R20/2019 pattern…) and even department. These presets come from published regulations and the sources linked here, as of Dec 2026; your grade card, academic regulations or exam cell is the final authority.";
