// Shape of content/site.json. The admin panel edits this file; every section reads from it.

export type Theme = {
  name: string;
  accent: string;
  accent2: string;
  /** Text colour on accent buttons in dark mode. */
  onAccent?: string;
  /** Accent and its text colour in light mode (for bright accents that need a darker shade there). */
  accentLight?: string;
  onAccentLight?: string;
  darkBg?: string; darkSurface?: string; darkInk?: string;
  lightBg?: string; lightSurface?: string; lightInk?: string;
  /** Inter, Urbanist, Space Grotesk, Poppins or Geist. */
  font?: string;
};
export type Link = { label: string; url: string };

export type CaseStudy = {
  slug: string; title: string; summary: string; client: string; role: string; period: string; cover: string;
  tags: string[]; stack: string[]; metrics: { value: string; label: string }[]; body: string;
  links: { label: string; url: string }[]; published: boolean; featured: boolean; seoTitle: string; seoDescription: string;
};

export type BlogPost = {
  slug: string; title: string; summary: string; date: string; cover: string; tags: string[]; body: string;
  published: boolean; seoTitle: string; seoDescription: string;
};

/** Something people can use today: an app, a live assistant or a free tool. */
export type Product = {
  name: string;
  tagline: string;
  /** App, Assistant, Tools… shown as a chip. */
  category: string;
  /** Live, Live demo, Early access, Beta… */
  status: string;
  platforms: string;
  price: string;
  description: string;
  features: string[];
  stack: string[];
  link: string;
  linkLabel: string;
  github: string;
  featured: boolean;
};

/** A kind of system I build for teams, with links that prove it. */
export type Solution = { title: string; forWho: string; outcome: string; deliverables: string[]; proof: Link[] };

export type SiteContent = {
  meta: {
    title: string;
    description: string;
    url: string;
    // Optional SEO / GEO fields (all fall back to sensible defaults in src/lib/seo.ts)
    keywords?: string[];
    ogImage?: string;
    locale?: string;
    twitterHandle?: string;
    googleVerification?: string;
    bingVerification?: string;
    themeColor?: string;
    languages?: string[];
    sameAs?: string[];
  };
  profile: {
    name: string;
    shortName: string;
    brand: string;
    role: string;
    taglines: string[];
    intro: string;
    location: string;
    email: string;
    phone: string;
    showPhone: boolean;
    portrait: string;
    portraitMono: string;
    cv: string;
    available: boolean;
    availabilityText: string;
    github: string;
    linkedin: string;
  };
  themes: Theme[];
  /** Which brand kit is live (a name from themes, or "rotate" for a new one each visit) and the default mode. */
  brand?: { activeKit?: string; defaultMode?: string };
  announcement: { enabled: boolean; text: string; link: string; linkLabel: string };
  stats: { value: string; label: string }[];
  marquee: { enabled: boolean; speed: number; items: { label: string; logo: string }[] };
  about: { paragraphs: string[]; focus: string[] };
  experience: {
    role: string;
    company: string;
    logo: string;
    period: string;
    location: string;
    points: string[];
    tags: string[];
  }[];
  education: { degree: string; school: string; logo: string; period: string; score: string }[];
  projects: {
    title: string;
    summary: string;
    /** Story fields shown on the card: a one-line hook, then problem → what I built → result. */
    hook?: string;
    problem?: string;
    built?: string;
    result?: string;
    category: string;
    tags: string[];
    image: string;
    github: string;
    demo: string;
    featured: boolean;
  }[];
  publications: { title: string; publisher: string; series: string; link: string; cover: string }[];
  certifications: { name: string; issuer: string; link: string; logo: string }[];
  /** The FDE loop: each group is a stage. `symbol` picks the icon (discover, prototype, data, deploy, measure, learn); `learning: true` shows the group as "Learning now". */
  skills: { group: string; items: string[]; symbol?: string; image?: string; imageCaption?: string; headline?: string; blurb?: string; proof?: string; learning?: boolean }[];
  spotlights: { tag: string; title: string; subtitle: string; description: string; images: string[]; link: string; linkLabel: string }[];
  gallery: { enabled: boolean; speed: number; items: { image: string; caption: string }[] };
  /** Logo wall in How I work. Logo: an SVG or PNG (Devicon / Simple Icons work well). */
  /** Show the Positions & leadership carousel under Highlights. */
  showLeadership?: boolean;
  techStack?: { name: string; logo: string; category: string; learning?: boolean }[];
  /** medal: gold | silver | bronze | podium | honour */
  achievements: { title: string; event: string; date: string; image: string; medal?: string; link?: string }[];
  leadership: { title: string; role: string; date: string; description: string; image: string; link?: string }[];
  collaborations: { name: string; role: string; logo: string; website: string; description: string }[];
  products?: Product[];
  solutions?: Solution[];
  /** Free browser tools at /student-kit. The tools themselves live in src/lib/studentKit.ts. */
  studentKit?: { enabled: boolean; title: string; intro: string };
  caseStudies?: CaseStudy[];
  blog?: BlogPost[];
  posts: { title: string; excerpt: string; date: string; url: string; image: string; kind: string }[];
  faq: { q: string; a: string }[];
  github: { username: string; showLiveRepos: boolean; hideRepos: string[] };
  contact: { heading: string; text: string; web3formsKey: string };
  chatbot: {
    name: string;
    greeting: string;
    fallback: string;
    suggestions: string[];
    rules: { keywords: string[]; answer: string; link?: Link }[];
  };
  /** label, title and intro override each section's heading; an empty intro hides it. */
  /** First-screen switches: turn hero extras on or off. */
  hero?: { showRail?: boolean; showProfileChip?: boolean; showBackdropPortrait?: boolean; showFloatingCards?: boolean; showStatBars?: boolean; showSocialRow?: boolean; showPhotoStrip?: boolean; showAvatar?: boolean; avatarImage?: string; avatarLines?: string[]; visual?: string; showBento?: boolean; photo?: string };
  sections: { id: string; label: string; visible: boolean; title?: string; intro?: string }[];
  /** The plain, ATS-friendly résumé at /resume. experienceLimit 0 shows every role. */
  resume?: {
    /** Max bullets shown per experience role on the resume (0 = all). */
    pointsPerRole: number;
    enabled: boolean;
    showPhone: boolean;
    summary: string;
    skills: { label: string; value: string }[];
    projects: { title: string; tech: string; points: string[] }[];
    experienceLimit: number;
    extra: { heading: string; lines: string[] }[];
  };
};

export type Repo = {
  name: string;
  description: string | null;
  url: string;
  homepage: string | null;
  language: string | null;
  stars: number;
  forks: number;
  pushedAt: string;
  topics: string[];
};
