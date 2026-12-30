# Portfolio: Mounik Prasad Javvaji

**Live:** https://mounikprasadjavvaji.vercel.app

My personal site, built so I can run it like a small product: every word, project, image, theme and SEO field is edited from a password-protected admin panel, and each save is a Git commit that redeploys the site.

## What it does

- **Content-driven site.** All content lives in [`content/site.json`](content/site.json), typed by [`src/lib/types.ts`](src/lib/types.ts). Pages: home, case studies, blog posts, an ATS-friendly résumé (`/resume`), an FAQ (`/faq`), products (`/products`) and the Student Kit (`/student-kit`).
- **Products & solutions (`/products`).** Product cards (Student Kit, Saathi, Alumnx Career Assistant) and the systems I build for teams, each with proof links; `SoftwareApplication` and `Service` structured data.
- **Student Kit (`/student-kit`).** Six free tools that run entirely in the browser (no sign-up, nothing uploaded, saved in `localStorage`): ATS résumé builder with PDF export, ATS keyword checker, SGPA/CGPA calculator, attendance calculator, cover letter builder and a Pomodoro study timer. Each tool page has `WebApplication`, `HowTo` and `FAQPage` data and its own share image; the registry is [`src/lib/studentKit.ts`](src/lib/studentKit.ts).
- **Admin panel (`/admin`).** A generic field editor over the JSON. When `GITHUB_TOKEN` is set, saves and uploads are committed to this repo through the GitHub Contents API, and Vercel redeploys; without it, they write to local disk.
- **Auth.** HMAC-signed session cookie; optional username; the admin password can be changed in the panel and is stored as scrypt + HMAC (peppered with `ADMIN_SECRET`, because this repo is public). Forgot password? works with a recovery key kept only in Vercel (`ADMIN_RECOVERY_KEY`). Login, password changes and resets are rate limited. **Sign in with GitHub** (a GitHub OAuth app, no scopes) lets in only the GitHub account with `ADMIN_GITHUB_ID`, checked by numeric id; the password form stays as a backup.
- **Search and AI discoverability.** Per-page titles, descriptions and canonicals, JSON-LD (`Person`, `ProfilePage`, `Article`, `BlogPosting`, `FAQPage`, breadcrumbs), sitemap, robots rules that allow AI crawlers, `llms.txt` and `llms-full.txt`, generated Open Graph images.
- **Rule-based chatbot.** Keyword rules from the content file; no LLM calls, no data leaves the page.
- **3D hero.** react-three-fiber crystal, loaded only after the first interaction or when the browser is idle, so text paints first.
- **Brand kits.** Five dark/light palettes, switchable in admin; accent fills are adjusted to keep WCAG AA contrast in every kit.

## Measured (Lighthouse 12, mobile, live site, Dec 2026)

| Performance | Accessibility | Best practices | SEO |
|---|---|---|---|
| 91–93 | 100 | 100 | 100 |

Two runs; total blocking time 50 ms, CLS 0.

## Stack

Next.js 16 (App Router, Turbopack) · React 19 · TypeScript · Tailwind CSS 4 · three.js / react-three-fiber · Motion · Lenis · Vercel · Web3Forms (contact form)

## Run locally

```bash
npm install
cp .env.example .env.local   # fill in values; never commit .env.local
npm run dev                  # http://localhost:3000
```

Without `GITHUB_TOKEN`, admin saves write to `content/site.json` on disk.

### Environment variables

| Name | Purpose |
|---|---|
| `ADMIN_USER` | Optional admin username |
| `ADMIN_PASSWORD` | Initial admin password (12+ characters) |
| `ADMIN_SECRET` | Signs sessions and peppers the stored password hash (32+ random characters) |
| `ADMIN_RECOVERY_KEY` | Optional. Turns on **Forgot password?** on the sign-in screen: this key sets a new password without the old one (24+ random characters; keep it in a password manager) |
| `GITHUB_OAUTH_CLIENT_ID` / `GITHUB_OAUTH_CLIENT_SECRET` | Optional. Turns on **Sign in with GitHub**; the OAuth app's callback URL is `<site>/api/admin/github/callback` |
| `ADMIN_GITHUB_ID` | Optional. Numeric GitHub user id allowed to sign in (defaults to mounik0313n's) |
| `GITHUB_TOKEN` | Fine-grained token with Contents read/write on this repo only; enables commit-on-save |
| `GITHUB_REPO`, `GITHUB_BRANCH` | Target repo and branch for admin commits (defaults suit this repo) |

## Project structure

```
content/            site.json (all content), uploads
src/app/            routes: home, admin, api, blog, case-studies, faq, resume, sitemap, robots, llms.txt
src/components/     site sections, admin editor, résumé, three.js scenes
src/lib/            content store, auth, SEO helpers, JSON-LD, chatbot rules
public/             images, CV PDF
```

## Decisions and trade-offs

- **JSON file over a database or CMS:** free, versioned in Git, every edit reviewable as a commit. The trade-off is one editor at a time and a redeploy per save (about a minute).
- **Rule-based chatbot over an LLM:** no API cost, no hallucinated claims about me, works offline; it only answers what the rules cover.
- **3D deferred, not removed:** keeps the look while protecting first paint on phones.

## Notes

AI coding tools (Claude) assisted with parts of this codebase; I reviewed, tested and deployed every change.

© Mounik Prasad Javvaji. Content and images are mine; code may be reused with credit.
