/** The brand mark: an "M" drawn as a path through three nodes, the middle one lit in the visit's accent colour. */
export default function Logo({ className = "size-8", animate = false }: { className?: string; animate?: boolean }) {
  return (
    <svg viewBox="0 0 64 64" className={className} role="img" aria-label="Mounik Prasad logo">
      <rect width="64" height="64" rx="18" fill="currentColor" />
      <path d="M17 45V19l15 17 15-17v26" fill="none" stroke="#fff" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round"
        pathLength={1} strokeDasharray={1} className={animate ? "logo-draw" : undefined} />
      <circle cx="32" cy="36" r="5.5" fill="var(--accent, #e2552c)" />
      <circle cx="32" cy="36" r="9.5" fill="none" stroke="var(--accent, #e2552c)" strokeOpacity=".35" strokeWidth="1.5" />
    </svg>
  );
}
