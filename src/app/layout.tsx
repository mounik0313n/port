import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Doto } from "next/font/google";
import { content } from "@/lib/content";
import { abs, keywords, langTag, locale, nameParts, siteUrl, themeColor, twitterHandle } from "@/lib/seo";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const doto = Doto({ variable: "--font-doto", subsets: ["latin"], weight: ["700", "900"] });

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
const verificationOther: Record<string, string> = {};
if (meta.bingVerification) verificationOther["msvalidate.01"] = meta.bingVerification;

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
  alternates: {
    canonical: "/",
    types: {
      "text/plain": [
        { url: "/llms.txt", title: `${profile.name}: summary for AI assistants` },
        { url: "/llms-full.txt", title: `${profile.name}: full profile for AI assistants` },
      ],
    },
  },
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
  ...(meta.googleVerification || meta.bingVerification
    ? {
        verification: {
          ...(meta.googleVerification ? { google: meta.googleVerification } : {}),
          ...(meta.bingVerification ? { other: verificationOther } : {}),
        },
      }
    : {}),
};

export const viewport: Viewport = {
  themeColor: themeColor(content),
  width: "device-width",
  initialScale: 1,
};

// Runs before paint: a new visit (new browser session) moves to the next theme.
const themeScript = `(function(){try{
var t=${JSON.stringify(content.themes.map((t) => [t.accent, t.accent2, t.name]))};
if(!t.length)return;
var i=sessionStorage.getItem('theme-i');
if(i===null){var n=(parseInt(localStorage.getItem('theme-n')||'-1',10)+1)%t.length;localStorage.setItem('theme-n',n);sessionStorage.setItem('theme-i',n);i=n}
i=+i%t.length;var r=document.documentElement;
r.style.setProperty('--accent',t[i][0]);r.style.setProperty('--accent-2',t[i][1]);r.dataset.theme=t[i][2];
}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang={langTag(content)}
      className={`${geistSans.variable} ${geistMono.variable} ${doto.variable} antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
