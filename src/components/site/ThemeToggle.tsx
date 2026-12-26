"use client";
import { Moon, Sun } from "lucide-react";

type VTDoc = Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };

/**
 * Dark / light switch. The choice is saved; with no choice saved the site follows the
 * system setting (the pre-paint script in layout.tsx applies it before first paint).
 * Where the browser supports it, the new theme spreads out from the button in a circle.
 */
export default function ThemeToggle({ className = "" }: { className?: string }) {
  const flip = (e: React.MouseEvent<HTMLButtonElement>) => {
    const root = document.documentElement;
    const next = root.dataset.mode === "light" ? "dark" : "light";
    const apply = () => {
      root.dataset.mode = next;
      try { localStorage.setItem("mode", next); } catch {}
      document.querySelector('meta[name="theme-color"]:not([media])')?.setAttribute("content", next === "light" ? "#e7e6e3" : "#07080a");
    };
    const doc = document as VTDoc;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!doc.startViewTransition || reduce) return apply();
    const x = e.clientX || window.innerWidth - 40, y = e.clientY || 40;
    const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    doc.startViewTransition(apply).ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 650, easing: "cubic-bezier(.22,1,.36,1)", pseudoElement: "::view-transition-new(root)" }
      );
    });
  };
  return (
    <button type="button" onClick={flip} aria-label="Switch between dark and light theme" title="Dark / light"
      className={`theme-toggle group relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-full border border-[var(--line)] bg-[var(--glass-strong)] text-ink transition hover:border-accent/50 hover:text-accent ${className}`}>
      <Sun className="icon-sun size-4 transition duration-500 group-hover:rotate-45" />
      <Moon className="icon-moon size-4 transition duration-500 group-hover:-rotate-12" />
    </button>
  );
}
