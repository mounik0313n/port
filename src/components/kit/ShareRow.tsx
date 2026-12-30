"use client";
import { track } from "@/components/site/Analytics";
import { useState } from "react";
import { Check, Link2, Share2 } from "lucide-react";
import { smallBtn } from "./ui";

/** Share buttons for class groups: WhatsApp, LinkedIn, copy link, and the phone's own share sheet. */
export default function ShareRow({ url, text }: { url: string; text: string }) {
  const [copied, setCopied] = useState(false);
  const wa = `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`;
  const li = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      track("share:copy");
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked */
    }
  };
  const native = () => {
    if (typeof navigator !== "undefined" && "share" in navigator) track("share:native");
    if (typeof navigator !== "undefined" && "share" in navigator) navigator.share({ title: text, url }).catch(() => {});
    else copy();
  };
  return (
    <div className="flex flex-wrap items-center gap-2 print:hidden">
      <span className="label mr-1">Share with your class</span>
      <a href={wa} target="_blank" rel="noopener noreferrer" className={smallBtn} onClick={() => track("share:whatsapp")}>WhatsApp</a>
      <a href={li} target="_blank" rel="noopener noreferrer" className={smallBtn} onClick={() => track("share:linkedin")}>LinkedIn</a>
      <button type="button" onClick={copy} className={smallBtn} aria-live="polite">
        {copied ? <Check className="size-3.5" aria-hidden /> : <Link2 className="size-3.5" aria-hidden />} {copied ? "Copied" : "Copy link"}
      </button>
      <button type="button" onClick={native} className={`${smallBtn} sm:hidden`} aria-label="Share">
        <Share2 className="size-3.5" aria-hidden /> Share
      </button>
    </div>
  );
}
