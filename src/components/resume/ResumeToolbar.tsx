"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

// A4 at 96dpi is 794 × 1123px. The paper uses the same 10mm × 13mm margins as
// @page, so the content box on screen matches the printable area of one sheet.
const MM = 96 / 25.4;
const PAGE_CONTENT_HEIGHT = 1123 - 2 * 10 * MM;

export default function ResumeToolbar({ targetId }: { targetId: string }) {
  const [pages, setPages] = useState<number | null>(null);

  useEffect(() => {
    const el = document.getElementById(targetId);
    if (!el) return;
    const measure = () => {
      const h = el.getBoundingClientRect().height;
      setPages(Math.max(1, Math.ceil((h - 0.5) / PAGE_CONTENT_HEIGHT)));
    };
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    // Web fonts or a late fallback font can change line breaks after first paint.
    document.fonts?.ready.then(measure).catch(() => {});
    return () => ro.disconnect();
  }, [targetId]);

  return (
    <div className="rs-toolbar" role="toolbar" aria-label="Résumé actions">
      <Link href="/" className="rs-tb-link">
        ← Back to site
      </Link>
      <span className="rs-tb-status" aria-live="polite">
        {pages === null
          ? "Measuring…"
          : pages === 1
            ? "Fits on 1 page"
            : `Runs to ${pages} pages: trim bullets in admin → Resume`}
      </span>
      <button type="button" className="rs-tb-button" onClick={() => window.print()}>
        Download PDF
      </button>
    </div>
  );
}
