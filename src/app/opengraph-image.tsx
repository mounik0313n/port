import { ImageResponse } from "next/og";
import { content as c } from "@/lib/content";

// Generated share card. If meta.ogImage is set in the admin, layout.tsx sets
// openGraph.images / twitter.images and Next uses that image instead of this one.
// Satori rule: any <div> with more than one child must have display:flex.

export const alt = `${c.profile.name}, ${c.profile.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  const accent = c.themes[0]?.accent || "#e2552c";
  const bg = c.meta.themeColor || "#e7e6e3";
  // Three proof points: stats first, then taglines as a fallback.
  const proof = [
    ...c.stats.map((s) => ({ value: s.value, label: s.label })),
    ...c.profile.taglines.map((t) => ({ value: "", label: t })),
  ].slice(0, 3);
  const chips = c.profile.taglines.slice(0, 4);

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: bg, padding: 48, fontFamily: "sans-serif" }}>
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            borderRadius: 36,
            padding: 52,
            background: `linear-gradient(160deg, rgba(255,255,255,0.88), rgba(255,255,255,0.45) 55%, ${accent})`,
            border: "2px solid white",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", fontSize: 26, letterSpacing: 6, color: "#555" }}>{c.profile.brand || c.profile.shortName}</div>
            <div style={{ display: "flex", fontSize: 22, color: "#555" }}>{c.profile.location}</div>
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 80, fontWeight: 700, color: "#111", letterSpacing: -3, lineHeight: 1 }}>{c.profile.name}</div>
            <div style={{ display: "flex", fontSize: 36, color: "#222", marginTop: 16 }}>{c.profile.role}</div>
            {chips.length > 0 && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 22 }}>
                {chips.map((t) => (
                  <div key={t} style={{ display: "flex", fontSize: 20, padding: "6px 16px", borderRadius: 999, background: "#111", color: "white" }}>
                    {t}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{ display: "flex", gap: 18 }}>
            {proof.map((p) => (
              <div
                key={`${p.value}${p.label}`}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  flex: 1,
                  padding: "16px 22px",
                  borderRadius: 22,
                  background: "rgba(255,255,255,0.75)",
                  border: "1px solid rgba(0,0,0,0.08)",
                }}
              >
                {p.value ? <div style={{ display: "flex", fontSize: 44, fontWeight: 700, color: "#111", lineHeight: 1 }}>{p.value}</div> : null}
                <div style={{ display: "flex", fontSize: 22, color: "#333", marginTop: p.value ? 6 : 0 }}>{p.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    size
  );
}
