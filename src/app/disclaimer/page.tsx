import type { Metadata } from "next";
import { content as c } from "@/lib/content";
import { shareImages } from "@/lib/seo";
import KitShell from "@/components/kit/KitShell";
import Prose from "@/components/writing/Prose";
import { PAGE_DATES, longDate } from "@/lib/pageDates";

const title = "Disclaimer";
const description = "What the free Student Kit tools and guides can and cannot promise: CGPA and attendance results are estimates, the similarity checker is not an official plagiarism check, and more.";

export const metadata: Metadata = {
  title: { absolute: `Disclaimer · ${c.profile.name}` },
  description,
  alternates: { canonical: "/disclaimer" },
  openGraph: { type: "website", url: "/disclaimer", title, description, images: shareImages(c) },
};

const UPDATED = longDate(PAGE_DATES.disclaimer);

const body = `## The short version

The Student Kit tools and guides are free, independent helpers built by ${c.profile.name}. They are not official, and they can be wrong. Before you rely on a result for anything that matters (an exam, a placement form, a scholarship, a visa, a job or a journal submission), check it against the official source.

## Not affiliated with any university or official body

This site is not connected to, approved by or endorsed by any university, college, exam board, UGC, AICTE, CBSE or any other regulator. University and board names appear only so you can pick the rules that apply to you. All trademarks belong to their owners.

## CGPA, SGPA and percentage

- Results are **estimates**. Grade points, credit rules, how failed or repeated subjects count, and CGPA-to-percentage formulas differ by university, by regulation year (R18, R20, 2019 pattern and so on) and sometimes by department. They also change.
- Each university preset shows its sources and whether we found the rule in an **official** document or only in **secondary** sources (calculator sites, college pages, news). Secondary rules are more likely to be out of date.
- Your official grade card, transcript, academic regulations or exam cell is the **final authority**. Use their figure on any form, application or certificate, not the one from this tool.
- Many employers and universities abroad ask for a conversion certificate from your university. A number from this site is not a substitute for it.

## Attendance

- Results are estimates based on the numbers you enter. The minimum percentage, whether it applies per subject or in aggregate, condonation, medical leave and on-duty rules are set by your university and college.
- Your college's own attendance record and rules decide whether you can sit an exam. "Classes you can miss" is a calculation, not permission.

## Résumé, ATS checker and cover letter

- You are responsible for everything you put on your résumé and cover letter being true.
- The ATS checker compares keywords with a job description. It is not the applicant tracking software any company uses, so it cannot tell you whether a real application will pass.
- No tool on this site can guarantee a shortlist, an interview, an internship or a job.

## Similarity checker (plagiarism)

- It only compares the texts you paste into it with each other. It does **not** search the internet, journals or previous submissions.
- It is not Turnitin, iThenticate, Urkund/Ouriginal or any official plagiarism checker, and universities and publishers do not accept its score.
- A low score does not prove your work is original. Cite every source you use, and run your institution's official check before you submit.

## Citations, flowcharts and PDFs

- Check generated references against the official style guide and your institution's or publisher's rules. DOI details come from Crossref and can be incomplete or wrong.
- The flowchart maker draws what you write; it does not check that your logic is correct.
- The PDF merger works on your device. Keep your originals, check the merged file before you submit it, and only combine documents you have the right to use.

## Roadmaps and guides

- Roadmaps, hour estimates, project ideas and the guides are general advice from personal experience, not a guarantee of results and not official guidance from any university, journal, publisher or employer.
- Where a guide talks about papers, book chapters or projects, your institution's and publisher's rules come first. Ethics and integrity rules (authorship, plagiarism, AI use, data) are yours to follow.

## Academic integrity

These tools help you do your own work. ${c.profile.name} does not write papers, theses, projects or assignments for students to submit as their own, and does not sell authorship.

## No warranty

The tools and guides are provided free and "as is", without any warranty that they are accurate, complete, current or fit for a particular purpose. To the extent the law allows, ${c.profile.name} is not liable for any loss or decision that comes from using them. Using the site means you accept this.

## Corrections

Found a wrong rule, an outdated formula or a mistake? Email ${c.profile.email} with the source (for example your university's regulation or circular) and it will be checked and fixed.

Last updated ${UPDATED}. See also the [privacy page](/privacy).`;

export default function DisclaimerPage() {
  return (
    <KitShell c={c} back={{ href: "/student-kit", label: "Student Kit" }} wide={false}>
      <p className="label">Disclaimer</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">What these tools can and cannot promise</h1>
      <p id="lead" className="mt-4 text-lg leading-relaxed text-ink/75">{description}</p>
      <div className="mt-10"><Prose body={body} /></div>
    </KitShell>
  );
}
