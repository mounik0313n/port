import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Doto, Inter, Urbanist, Space_Grotesk, Poppins } from "next/font/google";
import { content } from "@/lib/content";
import { abs, keywords, langTag, locale, nameParts, siteUrl, themeColor, twitterHandle } from "@/lib/seo";
import "./globals.css";
import Analytics from "@/components/site/Analytics";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const doto = Doto({ variable: "--font-doto", subsets: ["latin"], weight: ["700", "900"] });
// Brand-kit fonts. Not preloaded: the browser only downloads the one the live kit uses.
const inter = Inter({ variable: "--font-inter", subsets: ["latin"], preload: false });
const urbanist = Urbanist({ variable: "--font-urbanist", subsets: ["latin"], preload: false });
const grotesk = Space_Grotesk({ variable: "--font-grotesk", subsets: ["latin"], preload: false });
const poppins = Poppins({ variable: "--font-poppins", subsets: ["latin"], weight: ["400", "500", "600", "700"], preload: false });
const FONT_VARS: Record<string, string> = { Inter: "--font-inter", Urbanist: "--font-urbanist", "Space Grotesk": "--font-grotesk", Poppins: "--font-poppins", Geist: "--font-geist-sans" };

const { meta, profile } = content;
const base = siteUrl(content);
const names = nameParts(content);
const handle = twitterHandle(content);
// A custom share image from the admin replaces the generated opengraph-image /
// twitter-image. Next only skips the file images when `images` is present, so
// the key is added only when an image is set.
const shareImage = meta.ogImage
  ? [{ url: abs(content, meta.ogImage)!, width: 1200, height: 630, alt: `${profile.name}, ${profile.role}` }]
  : undefined;
// Accept either the bare code or the whole <meta ... content="CODE" /> tag pasted from Google or Bing.
const verifyCode = (v?: string) => (v ? (v.match(/content=["']([^"']+)["']/)?.[1] ?? v).trim() : "");
const googleCode = verifyCode(meta.googleVerification);
const bingCode = verifyCode(meta.bingVerification);
const verificationOther: Record<string, string> = {};
if (bingCode) verificationOther["msvalidate.01"] = bingCode;

export const metadata: Metadata = {
  metadataBase: new URL(base),
  title: { default: meta.title, template: `%s · ${profile.name}` },
  description: meta.description,
  applicationName: profile.brand || profile.name,
  authors: [{ name: profile.name, url: base }],
  creator: profile.name,
  publisher: profile.name,
  keywords: keywords(content),
  category: "technology",
  // No canonical here: each page sets its own, so /admin and the 404 page don't claim to be the home page.
  formatDetection: { telephone: false, email: false, address: false },
  openGraph: {
    type: "profile",
    url: base,
    title: meta.title,
    description: meta.description,
    siteName: profile.name,
    firstName: names.given,
    lastName: names.family,
    locale: locale(content),
    ...(shareImage ? { images: shareImage } : {}),
  },
  twitter: {
    card: "summary_large_image",
    title: meta.title,
    description: meta.description,
    ...(handle ? { site: handle, creator: handle } : {}),
    ...(shareImage ? { images: shareImage } : {}),
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  ...(googleCode || bingCode
    ? {
        verification: {
          ...(googleCode ? { google: googleCode } : {}),
          ...(bingCode ? { other: verificationOther } : {}),
        },
      }
    : {}),
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: themeColor(content) },
    { media: "(prefers-color-scheme: light)", color: "#e7e6e3" },
  ],
  width: "device-width",
  initialScale: 1,
};

// Runs before paint: picks the brand kit (fixed, or a new one each visit when set to
// "rotate") and the dark / light mode (saved choice, else the admin default, else the system).
const kits = content.themes.map((t) => ({
  n: t.name, a: t.accent, a2: t.accent2, oa: t.onAccent || "#ffffff", al: t.accentLight || t.accent, oal: t.onAccentLight || t.onAccent || "#ffffff",
  db: t.darkBg, ds: t.darkSurface, di: t.darkInk, lb: t.lightBg, ls: t.lightSurface, li: t.lightInk,
  f: FONT_VARS[t.font || "Geist"] || "--font-geist-sans",
}));
const brand = content.brand ?? {};
const themeScript = `(function(){try{
var r=document.documentElement,K=${JSON.stringify(kits)},A=${JSON.stringify(brand.activeKit || "rotate")},D=${JSON.stringify(brand.defaultMode || "system")};
var m=localStorage.getItem('mode');
if(m!=='light'&&m!=='dark')m=(D==='light'||D==='dark')?D:(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark');
r.dataset.mode=m;
if(!K.length)return;
var k=null,i;
if(A!=='rotate'){for(i=0;i<K.length;i++)if(K[i].n===A)k=K[i];}
if(!k){i=sessionStorage.getItem('theme-i');
if(i===null){var n=(parseInt(localStorage.getItem('theme-n')||'-1',10)+1)%K.length;localStorage.setItem('theme-n',n);sessionStorage.setItem('theme-i',n);i=n}
k=K[+i%K.length];}
var v={'--k-accent':k.a,'--k-on-accent':k.oa,'--k-accent-l':k.al,'--k-on-accent-l':k.oal,'--accent-2':k.a2,'--k-dark-bg':k.db,'--k-dark-surface':k.ds,'--k-dark-ink':k.di,'--k-light-bg':k.lb,'--k-light-surface':k.ls,'--k-light-ink':k.li};
for(var key in v)if(v[key])r.style.setProperty(key,v[key]);
r.style.setProperty('--k-font','var('+k.f+')');r.dataset.theme=k.n;
}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang={langTag(content)}
      className={`${geistSans.variable} ${geistMono.variable} ${doto.variable} ${inter.variable} ${urbanist.variable} ${grotesk.variable} ${poppins.variable} antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh">
        <a href="#experience" className="skip-link">Skip to content</a>
        <div className="scroll-progress" aria-hidden />
        {children}
        <Analytics />
      </body>
    </html>
  );
}
