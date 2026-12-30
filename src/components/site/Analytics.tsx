"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import type { TrackEvent } from "@/lib/trackEvents";

// Cookieless page-view counter (see /privacy). Sends only the path and the referring page;
// skipped on localhost, in admin, for automated browsers and when "Do Not Track" is on.
const off = () =>
  typeof window === "undefined" ||
  /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) ||
  navigator.webdriver ||
  navigator.doNotTrack === "1";

function send(body: Record<string, string>) {
  if (off()) return;
  const data = JSON.stringify(body);
  try {
    if (!navigator.sendBeacon?.("/api/track", new Blob([data], { type: "application/json" }))) {
      fetch("/api/track", { method: "POST", body: data, headers: { "Content-Type": "application/json" }, keepalive: true }).catch(() => {});
    }
  } catch {
    /* never break the page */
  }
}

/** Count a tool action, e.g. track("resume:pdf"). */
export const track = (event: TrackEvent) => send({ e: event });

export default function Analytics() {
  const path = usePathname();
  useEffect(() => {
    if (!path || path.startsWith("/admin")) return;
    send({ p: path, r: document.referrer });
  }, [path]);
  return null;
}
