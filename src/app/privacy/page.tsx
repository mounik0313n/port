import type { Metadata } from "next";
import { content as c } from "@/lib/content";
import { shareImages } from "@/lib/seo";
import KitShell from "@/components/kit/KitShell";
import Prose from "@/components/writing/Prose";
import { PAGE_DATES, longDate } from "@/lib/pageDates";

const title = "Privacy";
const description = "What this site and its free Student Kit tools collect (almost nothing), where your data stays, and which outside services are used.";

export const metadata: Metadata = {
  title: { absolute: `Privacy · ${c.profile.name}` },
  description,
  alternates: { canonical: "/privacy" },
  openGraph: { type: "website", url: "/privacy", title, description, images: shareImages(c) },
};

const UPDATED = longDate(PAGE_DATES.privacy);

const body = `## The short version

The Student Kit tools run in your browser. What you type into them (your résumé, grades, attendance, drafts, PDFs, diagrams, references) is processed on your device and saved only in your browser's local storage. I never receive it. There are no ads, no cookies for tracking and no third-party trackers. The site keeps simple visit counts (below) without cookies or IP addresses.

## What stays on your device

- **Tool data.** Saved in your browser's local storage so it is still there next time. Clear it with each tool's Clear or Reset button, or by clearing this site's data in your browser.
- **PDF files.** The PDF merger reads and builds files in memory on your device. They are never uploaded.
- **Theme choice.** Your light or dark choice is kept in local storage.

## When something leaves your device

- **Citation lookups.** When you click Fetch in the citation generator, the DOI you typed is sent to [Crossref](https://www.crossref.org/) to get the paper's details. Nothing else is sent.
- **Contact form.** If you send a message, your name, email and message go to me by email through [Web3Forms](https://web3forms.com/).
- **Share buttons.** WhatsApp and LinkedIn buttons open those services with the page link; they load nothing until you click.
- **Visit counts.** When you open a page, the site records a count for that page, plus the referring website (only its domain, such as google.com), your country (worked out by the host from the connection, not stored as an address) and whether you're on a phone, tablet or computer. It also counts tool actions such as "résumé PDF downloaded" or "shared on WhatsApp", never their content. Nothing identifies you: no cookies, no IP addresses, no user IDs, and the counts are kept for about 13 months. They're stored with [Upstash](https://upstash.com/). Turn on "Do Not Track" in your browser and you won't be counted at all.
- **Hosting.** The site is hosted on [Vercel](https://vercel.com/), which keeps standard server logs (such as IP address and pages requested) to run and protect the service.

## Accuracy

The calculators follow published rules where they say so, but universities change regulations. Your grade card, academic regulations or exam cell is always the final authority. The similarity checker only compares the texts you paste; it is not an official plagiarism check. See the [full disclaimer](/disclaimer).

## Contact

Questions about this page: ${c.profile.email}. Last updated ${UPDATED}.`;

export default function PrivacyPage() {
  return (
    <KitShell c={c} back={{ href: "/", label: "Home" }} wide={false}>
      <p className="label">Privacy</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">Your data stays with you</h1>
      <p id="lead" className="mt-4 text-lg leading-relaxed text-ink/75">{description}</p>
      <div className="mt-10"><Prose body={body} /></div>
    </KitShell>
  );
}
