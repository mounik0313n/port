import { ImageResponse } from "next/og";
import { content as c } from "./content";

// Share card for Student Kit pages, so a link sent in a class group shows what the tool is.
// Satori rule: any <div> with more than one child must have display:flex.

export const kitOgSize = { width: 1200, height: 630 };

export function kitOg(title: string, subtitle: string, chips: string[], label = "STUDENT KIT") {
  // Long titles (guides) get a smaller size so they fit in three lines.
  const titleSize = title.length > 48 ? 58 : title.length > 28 ? 68 : 84;
  const note = label === "STUDENT KIT" ? "Free · no sign-up · private" : `Updated guide · ${c.profile.name}`;
  const accent = c.themes[0]?.accent || "#e2552c";
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#111111", padding: 48, fontFamily: "sans-serif" }}>
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            borderRadius: 36,
            padding: 56,
            background: `linear-gradient(150deg, #1d1d1d 0%, #1b1b1b 55%, ${accent} 160%)`,
            border: "2px solid #2a2a2a",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", fontSize: 26, letterSpacing: 6, color: accent }}>{label}</div>
            <div style={{ display: "flex", fontSize: 22, color: "#9a9a9a" }}>{note}</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: titleSize, fontWeight: 700, color: "#f2f0ec", letterSpacing: -2, lineHeight: 1.04 }}>{title}</div>
            <div style={{ display: "flex", fontSize: 32, color: "#c9c6c0", marginTop: 20, lineHeight: 1.3 }}>{subtitle}</div>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              {chips.slice(0, 4).map((t) => (
                <div key={t} style={{ display: "flex", fontSize: 20, padding: "8px 18px", borderRadius: 999, background: "#262626", color: "#e8e6e1" }}>{t}</div>
              ))}
            </div>
            <div style={{ display: "flex", fontSize: 22, color: "#9a9a9a" }}>{c.profile.brand || c.profile.name}</div>
          </div>
        </div>
      </div>
    ),
    kitOgSize
  );
}
