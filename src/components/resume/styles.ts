// Styles for /resume only. Everything is scoped under .rs-root, except the
// html/body background overrides, which apply only while this page is mounted.
export const resumeCss = `
html:has(.rs-root), html:has(.rs-root) body { background: #e6e6e6; }

.rs-root { min-height: 100dvh; padding: 0 12px 48px; color: #111; }

.rs-toolbar {
  position: sticky; top: 0; z-index: 10;
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  width: 210mm; max-width: 100%; margin: 0 auto; padding: 10px 2px;
  font: 500 13px/1.3 var(--font-geist-sans), system-ui, sans-serif;
  background: #e6e6e6;
}
.rs-tb-link { color: #222; text-decoration: none; }
.rs-tb-link:hover { text-decoration: underline; }
.rs-tb-status { color: #444; text-align: center; flex: 1; }
.rs-tb-button {
  border: 1px solid #222; background: #111; color: #fff; border-radius: 6px;
  padding: 6px 12px; font: inherit; cursor: pointer;
}
.rs-tb-button:hover { background: #333; }

.rs-scroll { overflow-x: auto; }
.rs-paper {
  box-sizing: border-box; width: 210mm; min-height: 297mm; margin: 0 auto; padding: 10mm 13mm;
  background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.12), 0 6px 24px rgba(0,0,0,.08);
  color: #111;
  font-family: Charter, 'Bitstream Charter', 'Sitka Text', Cambria, Georgia, serif;
  font-size: 10pt; line-height: 1.15;
  /* no fi/fl ligatures: ATS parsers read them as odd characters and miss words like "certification" */
  font-variant-ligatures: none; font-feature-settings: "liga" 0, "clig" 0, "dlig" 0;
  -webkit-font-smoothing: auto;
}
.rs-paper * { box-sizing: border-box; }
.rs-paper a { color: inherit; text-decoration: none; }
.rs-paper a:hover { text-decoration: underline; }
.rs-paper ::selection { background: #cfd8e3; color: #111; }

.rs-name { margin: 0; text-align: center; font-size: 17pt; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; line-height: 1.1; }
.rs-contact { margin: 3pt 0 0; text-align: center; font-size: 9pt; color: #222; }
.rs-sep { padding: 0 .3em; color: #555; }

.rs-section { margin-top: 5pt; }
.rs-h { margin: 0 0 3pt; padding-bottom: 1pt; border-bottom: .6pt solid #111; font-size: 10.5pt; font-weight: 700; letter-spacing: .05em; text-transform: uppercase; break-after: avoid; page-break-after: avoid; }
.rs-p { margin: 0; text-align: justify; hyphens: manual; }

.rs-entry { margin-top: 3pt; break-inside: avoid; page-break-inside: avoid; }
.rs-entry:first-of-type { margin-top: 0; }
.rs-row { display: flex; justify-content: space-between; align-items: baseline; gap: 10pt; }
.rs-row > :first-child { flex: 1 1 auto; min-width: 0; }
.rs-date { flex: 0 0 auto; white-space: nowrap; }
.rs-org { font-weight: 700; }
.rs-tech { font-style: italic; }

.rs-ul { margin: 1pt 0 0; padding-left: 13pt; list-style: disc; }
.rs-ul > li { margin: 0; padding-left: 1pt; }
.rs-ul > li::marker { font-size: 8pt; }
.rs-skills { margin: 0; padding: 0; list-style: none; }
.rs-skills > li { margin: 0; }

@media print {
  @page { size: A4; margin: 10mm 13mm; }
  html, body, html:has(.rs-root), html:has(.rs-root) body { background: #fff !important; }
  body > :not(.rs-root):not(:has(.rs-root)) { display: none !important; }
  .rs-root { padding: 0; min-height: 0; }
  .rs-toolbar { display: none !important; }
  .rs-scroll { overflow: visible; }
  .rs-paper { width: auto; min-height: 0; margin: 0; padding: 0; box-shadow: none; }
  .rs-paper a:hover { text-decoration: none; }
}
`;
