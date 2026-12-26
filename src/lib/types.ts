// Shape of content/site.json. The admin panel edits this file; every section reads from it.

export type Theme = { name: string; accent: string; accent2: string };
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
    category: string;
    tags: string[];
    image: string;
    github: string;
    demo: string;
    featured: boolean;
  }[];
  publications: { title: string; publisher: string; series: string; link: string; cover: string }[];
  certifications: { name: string; issuer: string; link: string; logo: string }[];
  skills: { group: string; items: string[] }[];
  spotlights: { tag: string; title: string; subtitle: string; description: string; images: string[]; link: string; linkLabel: string }[];
  gallery: { enabled: boolean; speed: number; items: { image: string; caption: string }[] };
  achievements: { title: string; event: string; date: string; image: string }[];
  leadership: { title: string; role: string; date: string; description: string; image: string }[];
  collaborations: { name: string; role: string; logo: string; website: string; description: string }[];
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
  sections: { id: string; label: string; visible: boolean }[];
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
