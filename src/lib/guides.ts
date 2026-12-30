// Long-form guides at /guides/<slug>. Honest, practical, answer-first.
// Body uses the small Markdown subset in src/components/writing/Prose.tsx:
// "## " / "### " headings, "- " bullets, **bold**, [label](url) links, blank-line paragraphs.
// The guide page splits the body on "## " headings to build the table of contents.

export type Guide = {
  slug: string;
  title: string;
  seoTitle: string;
  seoDescription: string;
  summary: string;
  /** YYYY-MM-DD */
  updated: string;
  tags: string[];
  /** Student Kit tool slugs to link under "Tools for this". */
  tools: string[];
  body: string;
  faq: { q: string; a: string }[];
};

const UPDATED = "2026-12-30";

export const GUIDES: Guide[] = [
  {
    slug: "final-year-project-guide",
    title: "Final-year & capstone project guide",
    seoTitle: "Final-Year Project & Capstone Guide (Step by Step)",
    seoDescription:
      "Pick a problem worth solving, scope it to one semester, write the report, prepare for the viva and turn it into a paper. A practical guide for students.",
    summary:
      "Pick a real problem with real data, cut it to what a small team can finish in 12–16 weeks, ship a working demo early, and write the report as you go. That is most of it; the rest of this guide is how.",
    updated: UPDATED,
    tags: ["final year project", "capstone", "project report", "viva"],
    tools: ["flowchart-maker", "citation-generator", "similarity-checker", "pdf-merger", "roadmap-maker"],
    body: `A good final-year or capstone project solves one real problem for a real user, uses data you can actually get, and ends in a demo that works in front of the panel. Pick the problem first, cut the scope to what your team can finish in 12–16 weeks, build a rough working version by week 6, and write the report alongside the code rather than in the last fortnight. Examiners and recruiters both reward a small thing that works over a big thing that almost works.

## Choose a problem, not a technology

Most weak projects start with "let's do something with blockchain" or "an AI chatbot". Strong ones start with a person and a pain: a hostel warden who tracks complaints on paper, a shop that cannot see which items go out of stock, a lab whose sensor readings sit in Excel. Ask three questions before you commit:

- **Who is the user?** Name an actual person or role you can talk to at least twice during the semester.
- **Can you get the data?** Open datasets (Kaggle, data.gov.in, UCI, government portals), an API, your college's own records with permission, or data you collect yourself. If you cannot get data in week 1, change the topic.
- **What does "done" look like?** One sentence: "A warden can log, assign and close a complaint from a phone, and see weekly counts." If you cannot write that sentence, the scope is not clear yet.

Technology choice comes after. Use what at least one teammate already knows, plus one new thing worth learning.

## Scope it to one semester

A semester has fewer working weeks than it looks: exams, festivals, placement drives and internal reviews eat into it. Plan for about 12 effective weeks and keep 2 weeks of buffer.

- **Must-have:** the smallest version that solves the problem end to end (input → processing → output the user sees).
- **Should-have:** one feature that makes it clearly better (alerts, a dashboard, a model that beats a simple baseline).
- **Could-have:** everything else. Write these down as "future work" in the report; that section is where they belong.

If your must-have list has more than five items, it is too big.

## Team roles that actually work

For a team of three or four, give each person ownership of one area and one shared duty:

- **Product and report owner:** talks to the user, keeps the requirements and writes the report skeleton from week 1.
- **Backend and data owner:** database, APIs, data cleaning, the model if there is one.
- **Frontend and demo owner:** the screens the panel will see, and the demo script.
- **Testing and integration (shared):** everyone writes tests or checks for their own part.

Use one shared Git repository from day 1, with small commits and clear messages. Your commit history is evidence of who did what, which matters in viva and in interviews.

## Milestones for a 14-week semester

- **Weeks 1–2:** problem statement, user interviews, data in hand, literature survey started, rough architecture diagram.
- **Weeks 3–5:** working skeleton: data flows end to end, even if ugly. Review 1 with your guide.
- **Weeks 6–9:** must-have features done; baseline results measured; screenshots captured for the report.
- **Weeks 10–11:** should-have feature, testing with the real user, fix what they struggle with.
- **Weeks 12–14:** report final draft, similarity check, slides, demo rehearsals, viva preparation.

Put these weeks into the [Roadmap Maker](/student-kit/roadmap-maker) and tick them off as a team.

## Report structure examiners expect

Most Indian universities give a template; follow it exactly (margins, fonts, certificate pages). The core chapters are nearly always:

- **Abstract (150–250 words):** problem, what you built, how you tested it, the main result with a number.
- **Introduction:** the problem, why it matters, objectives, scope and limitations.
- **Literature survey:** 10–20 relevant sources, grouped by approach, ending with the gap your project addresses. A table comparing papers (method, dataset, result, limitation) reads well.
- **System design / methodology:** architecture diagram, data flow, use-case or sequence diagrams, algorithms, tools and why you chose them.
- **Implementation:** key modules, screenshots, important code explained briefly (not pasted page after page).
- **Results and discussion:** what you measured, against what baseline, with tables and charts. Be honest about where it fails.
- **Conclusion and future work.**
- **References:** in the style your department asks for (IEEE is common in engineering).

Draw diagrams with the [Flowchart Maker](/student-kit/flowchart-maker), format references with the [Citation Generator](/student-kit/citation-generator), and combine the certificate, declaration and report PDFs with the [PDF Merger](/student-kit/pdf-merger).

## Originality and plagiarism checks

Your report will usually be checked with Turnitin or a similar tool. Many universities apply the UGC (Promotion of Academic Integrity and Prevention of Plagiarism in Higher Educational Institutions) Regulations, 2018, under which similarity up to 10% carries no penalty and higher bands carry increasing penalties ([summary](https://www.drishtiias.com/daily-news-analysis/hrd-ministry-approves-norms-against-plagiarism)). Your college's own rule may be stricter, so ask your guide for the exact limit.

- Write the literature survey in your own words from notes, not by editing copied paragraphs.
- Quote and cite when you need someone's exact words.
- Before submitting, compare your draft with the sources you read using the [Similarity Checker](/student-kit/similarity-checker). It catches accidental copying from what you used; it does not replace your university's official check.

## The demo and the viva

The demo is where projects are won or lost. Write a two-minute demo script, rehearse it on the machine you will use, and keep a recorded video as backup in case the network or a laptop fails.

Questions panels commonly ask:

- Why did you choose this problem, and who uses it?
- Why this algorithm, model or framework over the alternatives?
- What dataset did you use, how big is it, and how did you clean it?
- How did you evaluate it? What is your baseline?
- What happens when the input is wrong or missing?
- What was your individual contribution? Show me in the code.
- What are the limitations, and what would you do with three more months?

Every team member should be able to explain the whole architecture, not only their part.

## Buying a project: why it backfires

Ready-made projects are sold openly around every engineering campus. Be clear about what you are buying:

- **The viva exposes it.** Examiners ask you to change a line of code or explain a design choice. People who did not build it cannot.
- **Plagiarism tools catch reused reports.** The same project is often sold to many colleges, and similarity databases keep past submissions.
- **Interviews expose it again.** Your final-year project is the first thing interviewers ask about. A project you cannot defend is worse than a smaller one you built.
- **It is academic misconduct.** Submitting someone else's work as your own can cost you the degree.

Getting help is fine: a mentor, a senior, a guide or documentation. The line is simple: you make the decisions and write the code and report yourself.

## Turn it into a paper

A finished project with honest results is often one step from a conference paper. Narrow it to one contribution, compare against at least one baseline, and follow the [research paper guide](/guides/research-paper-guide). A paper, the GitHub repository and a short demo video together make your strongest résumé entry.`,
    faq: [
      { q: "How do I choose a final-year project topic?", a: "Start from a real user with a real problem and data you can get in the first week. Then pick technology your team knows plus one new skill. If you cannot describe 'done' in one sentence, narrow the topic." },
      { q: "How many weeks does a final-year project take?", a: "Plan for about 12 effective weeks in a semester, with 2 weeks of buffer for exams and placement drives. Aim for a working end-to-end skeleton by week 5." },
      { q: "What plagiarism percentage is allowed in a project report?", a: "Many Indian universities follow the UGC 2018 regulations, where similarity up to 10% carries no penalty, but your college may set its own limit. Ask your guide for the exact rule before submitting." },
      { q: "Is it okay to buy a final-year project?", a: "No. It is academic misconduct, it usually fails in the viva and in interviews, and reused reports are flagged by plagiarism tools. Getting help from mentors is fine as long as you build and write it yourself." },
    ],
  },
  {
    slug: "research-paper-guide",
    title: "How to write and publish your first research or review paper",
    seoTitle: "How to Write & Publish Your First Research Paper (Students)",
    seoDescription:
      "Research vs review papers, finding a gap, a simple literature review method, paper structure, picking a journal or conference and avoiding predatory ones.",
    summary:
      "Choose one narrow question, read systematically, compare against a baseline, write in the standard structure, and submit to an indexed venue you have checked yourself. Expect months, not weeks.",
    updated: UPDATED,
    tags: ["research paper", "review paper", "publication", "Scopus", "predatory journals"],
    tools: ["citation-generator", "similarity-checker", "flowchart-maker", "pdf-merger"],
    body: `To publish your first paper as a student, pick one narrow question, read the literature systematically, run an honest experiment against a baseline (or, for a review, compare published work in a structured way), write it in the standard structure, and submit to an indexed journal or conference you have checked yourself. Expect the process to take several months from first draft to acceptance, and do not pay anyone who promises guaranteed publication.

## Research, review or survey paper?

- **Research (original) paper:** you contribute something new: a method, a dataset, an experiment, or a result. It needs data and a comparison with existing approaches.
- **Review paper:** you collect, compare and critically summarise what others have published on a focused topic, and point out gaps. It needs careful reading, not new experiments, but it must add analysis, not just paraphrase.
- **Survey paper:** a broad review of a whole area, often with a taxonomy. Good surveys are usually written by people who have worked in the area for a while; as a first paper, a focused review is more realistic.

For most students, either a focused review or a small research paper built on a strong final-year project is the right first step.

## Finding a gap you can actually fill

A research gap is a specific question that existing work does not answer well. You find it by reading, not by guessing.

- Read 5–10 recent papers in your area (last 3–5 years), especially their "limitations" and "future work" sections.
- Look for patterns: methods only tested on one dataset, results never compared with a simple baseline, a problem studied abroad but not with Indian data, or a new tool nobody has evaluated yet.
- Write your question in one sentence: "Does X improve Y on dataset Z compared with W?"

Small, specific and testable beats broad and impressive.

## A simple, defensible literature review

Reviewers trust reviews that show how papers were chosen. A light version of the PRISMA approach works well for students:

- **Define search terms** and the databases you used (Google Scholar, IEEE Xplore, ACM Digital Library, Scopus or Web of Science if your library has access, arXiv).
- **Set inclusion rules:** years, language, paper types, minimum relevance.
- **Record counts:** how many you found, how many you screened out by title or abstract, how many you read in full.
- **Extract the same fields from every paper** into a table: problem, method, dataset, metric, result, limitation.
- **Synthesise:** group papers by approach and say what the group shows, where they disagree and what is missing.

A comparison table and a small flow diagram of your selection process (draw it with the [Flowchart Maker](/student-kit/flowchart-maker)) make a review much stronger.

## Structure of a research paper

Most venues follow IMRaD or something close to it:

- **Title:** specific, with the key method and problem.
- **Abstract:** problem, approach, data, main result with a number, conclusion. Usually 150–250 words.
- **Introduction:** context, the gap, your contribution in two or three bullet points, and the paper's layout.
- **Related work:** what exists and how yours differs.
- **Method:** enough detail for someone to reproduce it.
- **Experiments and results:** datasets, metrics, baselines, results tables, and honest analysis.
- **Discussion and limitations.**
- **Conclusion and future work.**
- **References** in the venue's style (IEEE, APA, Springer's styles). The [Citation Generator](/student-kit/citation-generator) helps with formatting; your reference manager (Zotero is free) helps with keeping track.

Always use the venue's official template (often LaTeX or Word) from the start.

## Writing it

- Write the method and results first, while the work is fresh; then the introduction; the abstract last.
- One idea per paragraph. Short sentences.
- Every claim needs evidence: a citation, a table, or a figure.
- Report what did not work. Reviewers respect honest limitations more than inflated results.
- If you use AI writing tools, check your venue's policy. Many publishers require you to disclose such use, and none accept an AI tool as an author.

## Where to submit: conferences vs journals

- **Conferences** are faster (often a few months from submission to decision) and give you a presentation, but registration fees apply. Proceedings published by IEEE, Springer (for example, Lecture Notes series) or ACM are widely indexed.
- **Journals** take longer (several months to a year or more with revisions) but carry more weight.

Check indexing yourself before submitting:

- **Scopus:** search the [Scopus source list](https://www.scopus.com/sources).
- **Web of Science:** search the [Master Journal List](https://mjl.clarivate.com/).
- **Open-access journals:** check the [DOAJ](https://doaj.org/).
- **UGC-CARE:** UGC discontinued the UGC-CARE journal list in February 2025 and issued suggestive parameters for institutions to judge journals instead ([report](https://theprint.in/india/ugc-discontinues-care-journal-list-suggests-parameters-for-choosing-peer-reviewed-journals/2489617)). Ask your institution which criteria it now uses.

## Spotting predatory journals

Predatory journals charge fees and publish with little or no real peer review. Papers there can hurt your record. Warning signs:

- An email inviting you to submit, often flattering and urgent.
- A promise of publication in days, or "guaranteed acceptance".
- A broad scope ("engineering, management and medical sciences").
- An impact factor from an unknown metrics company, or claims of indexing you cannot verify on Scopus or Web of Science.
- No clear editorial board with real, checkable people.

Use the [Think. Check. Submit.](https://thinkchecksubmit.org/) checklist before sending any manuscript.

## Fees, honestly

Many subscription journals charge authors nothing. Open-access journals often charge an article processing charge (APC), which at major publishers can run from hundreds to a few thousand US dollars; some offer waivers for authors from certain countries. Conferences charge registration. Paying is not the problem; paying a venue that does not do real peer review is.

## Plagiarism and similarity

Journals run submissions through similarity tools such as iThenticate. Many Indian institutions also apply the UGC 2018 plagiarism regulations, where similarity up to 10% carries no penalty ([summary](https://www.drishtiias.com/daily-news-analysis/hrd-ministry-approves-norms-against-plagiarism)). Reusing your own published text without citing it (self-plagiarism) also counts. Use the [Similarity Checker](/student-kit/similarity-checker) to compare your draft with the papers you read before submitting.

## Authorship ethics

- Authors are the people who made a substantial contribution to the work and can take responsibility for it. Your guide or mentor usually qualifies if they shaped the work.
- Adding someone who did nothing (gift authorship) or leaving out someone who contributed (ghost authorship) is misconduct.
- **Buying or selling authorship slots, or paying someone to write a paper you submit as your own, is research misconduct.** Papers get retracted, and retractions follow your name.

## Responding to reviewers

Most first submissions come back with "major revisions" or a rejection. Both are normal. For a revision:

- Thank the reviewers once, then answer every comment in a numbered response letter: the comment, what you changed, and where (section and line).
- Do the extra experiment if it is reasonable; reviewers notice when authors argue instead of testing.
- If you disagree, explain why politely with evidence, and still clarify the text so the next reader does not have the same doubt.
- Keep the revised manuscript's changes highlighted if the venue asks for it.

If the paper is rejected, read the reviews carefully, fix the real problems, and submit to another suitable venue. Never submit the same paper to two venues at the same time; that is duplicate submission and counts as misconduct.

## Realistic timeline for a first paper

- **Weeks 1–4:** question, literature review, plan.
- **Weeks 5–10:** experiments or structured review.
- **Weeks 11–14:** writing, feedback from your guide, revision.
- **Then:** submission, review (weeks to months), revisions, decision.

It is slow. Start in your third year if you want it on your résumé before placements.`,
    faq: [
      { q: "Can an undergraduate publish a research paper?", a: "Yes. A focused review or a small, well-evaluated research paper built on a strong project is realistic. Work with a faculty guide and target an indexed conference or journal." },
      { q: "How do I check if a journal is Scopus indexed?", a: "Search for the exact journal title or ISSN on the Scopus source list (scopus.com/sources). Do not rely on the journal's own website or an emailed claim." },
      { q: "Is the UGC-CARE list still valid?", a: "UGC discontinued the UGC-CARE journal list in February 2025 and replaced it with suggestive parameters for institutions to judge journal quality. Check your institution's current rules." },
      { q: "How do I spot a predatory journal?", a: "Unsolicited invitations, guaranteed or very fast acceptance, a very broad scope, unverifiable indexing claims and fake impact factors are red flags. Use the Think. Check. Submit. checklist." },
      { q: "Is it okay to pay someone to write my paper?", a: "No. Submitting a paper someone else wrote, or buying an authorship slot, is research misconduct and can lead to retraction and disciplinary action." },
    ],
  },
  {
    slug: "book-chapter-guide",
    title: "How to get a book chapter published (Springer, CRC Press, IGI, Elsevier)",
    seoTitle: "How to Publish a Book Chapter (Springer, CRC, Elsevier)",
    seoDescription:
      "Find calls for chapters, write a proposal editors accept, survive review, sign the agreement and avoid paid schemes. From a Springer and CRC Press author.",
    summary:
      "Find a call for chapters that fits work you have already done, send a tight abstract before the deadline, write the full chapter to the editor's template, revise after review and sign the publisher's agreement. Reputable edited books rarely charge authors.",
    updated: UPDATED,
    tags: ["book chapter", "Springer", "CRC Press", "edited book", "publication"],
    tools: ["citation-generator", "similarity-checker", "flowchart-maker", "pdf-merger"],
    body: `To publish a book chapter, find a call for chapters for an edited book on a topic you already know, send the editors a short, specific abstract or proposal before the deadline, write the full chapter to their template once accepted, revise after peer review, and sign the publisher's agreement. The whole process usually takes several months to over a year. Reputable publishers' edited volumes rarely ask chapter authors to pay for standard (non open-access) publication, so treat any request for money with care.

## What an edited book chapter is

An edited book has one or more volume editors who plan the topic and invite or select chapters from different authors. Each chapter is a self-contained piece, often a focused review, a case study or an applied method, usually 15–30 pages. Edited books from Springer, CRC Press (Taylor & Francis), Elsevier, Wiley and IGI Global are common in engineering and computer science.

Chapters suit students and early researchers well: they value clear explanation and applied work, and a strong final-year project or literature review can be the starting point.

## Where to find calls for chapters

- **Publisher sites and series pages.** Springer and CRC Press list book series; series editors and volume editors announce calls through them.
- **Editors' own posts** on LinkedIn, ResearchGate and university pages. Search for "call for chapters" plus your topic.
- **Your faculty network.** Professors who edit volumes often look for contributors among students and colleagues.
- **Call aggregators** and mailing lists in your field.

Before you write anything, check the book: Who is the publisher? Who are the editors and are they real, checkable academics? Which series is it in, and where is that series indexed? Many Springer series list their indexing (for example, Scopus) on the series page; confirm it there rather than trusting an email.

## The proposal or abstract

Most calls ask first for a 300–500 word abstract or a one-page proposal. Editors receive many, so make yours easy to accept:

- A working title that matches the book's theme in the editors' own words.
- The problem and why it matters to the book's readers.
- What the chapter will cover, as a short outline of sections.
- What is new or useful: a comparison, a framework, a case study, a dataset, practical guidance.
- Your relevant experience in one or two lines.

Send it before the deadline and follow the format exactly. Late or off-topic abstracts are usually rejected without comment.

## Writing the full chapter

Once the abstract is accepted, you will get a template and a deadline (often two to four months).

- Use the publisher's template from the first line; reformatting later wastes days.
- Structure: introduction, background, the core sections, a discussion of challenges and future directions, conclusion, references.
- Write for the book's reader, usually a graduate student or practitioner. Explain, do not just list.
- Use figures and tables you made yourself (the [Flowchart Maker](/student-kit/flowchart-maker) helps with diagrams). If you reuse a published figure, you need permission from the copyright holder.
- Format references in the style the editors ask for; the [Citation Generator](/student-kit/citation-generator) helps.
- Check originality against your sources with the [Similarity Checker](/student-kit/similarity-checker). The publisher will also run its own check.

## Why chapter proposals get rejected

Editors reject most proposals for reasons that are easy to avoid:

- **Off-topic:** the abstract fits the general field but not the book's specific theme or its listed topics.
- **Too broad:** "Artificial intelligence in healthcare" in 20 pages cannot say anything new. "Explainable models for diabetic retinopathy screening in low-resource clinics" can.
- **No clear contribution:** it restates textbook material without a comparison, framework, case study or practical guidance.
- **Overlap:** another accepted chapter already covers the same ground. Reading the call's list of topics and choosing a less obvious one helps.
- **Careless submission:** wrong format, missing author details or a late email.

## A realistic timeline

Every book differs, but a typical schedule looks like this:

- **Month 0:** call for chapters announced; abstracts due in four to eight weeks.
- **Month 2:** abstract decisions; full chapter due two to four months later.
- **Months 5–7:** peer review and first revision.
- **Months 7–9:** final acceptance, agreement signed, production (copy-editing, proofs).
- **Months 9–15:** online publication, often chapter by chapter, then the full book.

Proofs usually arrive with a short deadline of a few days. Check names, affiliations, equations, figures and references carefully at that stage; it is your last chance.

## Co-authoring with a guide or senior

For a first chapter, writing with a faculty member or an experienced researcher makes acceptance more likely and teaches you the process. Agree at the start who writes which sections, who handles correspondence (the corresponding author) and the author order. Every listed author should have contributed real work and be able to stand behind the chapter.

## Review and revision

Chapters go through peer review organised by the editors. Expect comments on scope, depth, clarity and references, and one or two rounds of revision. Answer every comment in a short response document: what you changed and where, or why you disagree.

## Checklist before sending the full chapter

- It follows the editors' template, word or page limit and reference style.
- The title and abstract still match what was accepted, or you have told the editors about changes.
- Every figure and table is yours or has written permission, and each is cited in the text.
- References are complete, consistent and actually cited in the text.
- All co-authors have read and approved the final version.
- You have compared it with your sources using a similarity check and fixed any copied passages.
- Author names, affiliations, ORCID IDs and the corresponding author's email are correct.

## The agreement and copyright

Before publication you sign an agreement with the publisher (names vary: consent to publish, licence to publish, copyright transfer). Read what rights you keep, such as sharing a preprint or using the chapter in your thesis. Open-access chapters keep more rights for the author but usually carry a fee.

## Costs: what is normal and what is not

- Standard publication of a chapter in a reputable edited volume usually costs the author nothing.
- Open-access publication of a chapter usually has a charge, paid by the author or their institution, and is optional.
- Be careful with offers that charge a "processing" or "publication" fee for a non open-access chapter, guarantee acceptance, or promise publication within weeks. Check the editors and publisher independently, and use the [Think. Check. Submit.](https://thinkchecksubmit.org/) checklist.

## How it counts

A chapter in a well-known, indexed book series counts as a publication on your CV and in many academic evaluations, though usually below a journal article in the same field. For job applications in industry, what counts is what you can explain: be ready to talk about the chapter's content in an interview.

## A note from the author of this guide

I'm Mounik Prasad Javvaji. I have contributed chapters to Springer Nature (Studies in Big Data) and CRC Press books. I'm open to collaborating on book chapters and review papers where I can contribute real work, such as AI, data engineering and applied analytics. I don't write chapters for others to submit under their own name. If you're an editor or researcher with a fit, [get in touch](/#contact).`,
    faq: [
      { q: "How long does it take to publish a book chapter?", a: "From call for chapters to publication, usually several months to over a year: abstract selection, a few months to write, peer review, revision, then production." },
      { q: "Do I have to pay to publish a book chapter?", a: "Usually not for standard publication in reputable edited volumes from publishers like Springer or CRC Press. Open-access chapters typically carry an optional fee. Be wary of anyone charging for guaranteed acceptance." },
      { q: "Does a book chapter count as a publication?", a: "Yes. A chapter in a reputable, indexed book series counts on your CV and in many evaluations, usually weighted below a journal article in the same field." },
      { q: "Can a student publish a book chapter?", a: "Yes. Students often contribute focused reviews or applied case studies, ideally with a faculty member or experienced co-author." },
    ],
  },
  {
    slug: "ai-agents-guide",
    title: "Build your first AI agent: a practical guide",
    seoTitle: "Build Your First AI Agent: Practical Guide for Students",
    seoDescription:
      "What an AI agent really is, when not to build one, tool design, RAG, guardrails, evals and cost per task, plus a minimal architecture and project ideas.",
    summary:
      "An agent is a language model calling tools in a loop until a task is done. Start with one narrow task, three or four well-described tools, a small test set and a cost budget; add complexity only when the tests say you need it.",
    updated: UPDATED,
    tags: ["AI agents", "LLM", "RAG", "evals", "tool calling"],
    tools: ["flowchart-maker", "roadmap-maker"],
    body: `An AI agent is a language model that can call tools (search, a database, an API, a calculator) in a loop: it reads the request, decides which tool to call, reads the result, and repeats until it can answer or act. To build a good first agent, pick one narrow task, give the model three or four clearly described tools, write a small test set before you tune anything, add guardrails for what it must never do, and measure cost per task. Most of the quality comes from the tools, the data and the tests, not from clever prompts.

## What an agent is, and is not

The minimal loop is:

- The user sends a request.
- The model either answers directly or asks to call a tool with specific arguments.
- Your code runs the tool and returns the result to the model.
- The model continues until it answers, or until a limit you set (for example, four tool calls) is reached.

Every major model provider supports this "tool calling" or "function calling" pattern. Frameworks wrap the loop, but you can write it in under a hundred lines, which is the best way to understand it.

## When not to build an agent

- **The steps are always the same.** Write a normal program or a fixed pipeline. It is cheaper, faster and easier to test.
- **A single model call answers it.** Summarise, classify or extract with one call and a good prompt.
- **Mistakes are expensive and hard to check.** Keep a human in the loop or do not automate it yet.

Agents earn their cost when the right next step depends on what earlier steps found.

## Designing tools

Tools are the agent's hands. Good tools are:

- **Narrow and named for what they do:** search_policies(query), get_order(order_id), run_readonly_sql(query).
- **Well described:** the description says when to use the tool, what each argument means, and what it returns. The model reads this text to decide.
- **Safe by construction:** read-only database users, allow-listed tables, row limits and timeouts, inside the tool, not only in the prompt.
- **Honest about failure:** return a clear error the model can act on ("no order with that ID") instead of crashing.

Start with three or four tools. Agents with many overlapping tools pick the wrong one more often.

## Retrieval (RAG) basics

When the agent must answer from your documents, give it a search tool over them. This is retrieval-augmented generation (RAG):

- Split documents into chunks of a few hundred words with some overlap.
- Index them for search. Keyword search (BM25) and vector search (embeddings) find different things; combining both (hybrid search) is a strong default.
- Return the top few chunks with their source, and ask the model to cite sources and to say "I don't know" when the chunks do not contain the answer.

My [Grounded Docs Q&A](https://github.com/mounik0313n/grounded-docs-qa) project shows hybrid retrieval with cited answers, and the [SQL Insights Agent](https://github.com/mounik0313n/sql-insights-agent) shows a read-only SQL tool with guardrails.

## Guardrails

- **Input:** strip or flag personal data you should not send to a model, and limit input length.
- **Tools:** permissions enforced in code; no write access unless the task needs it.
- **Loop limits:** a maximum number of tool calls and a time limit per request.
- **Output:** check that answers cite sources when they should, and that the agent does not reveal its instructions or secrets.
- **Logging:** keep a trace of each step (with personal data masked) so you can debug real failures.

## Evals: test before you tune

Write a small golden set before you change prompts: 20–50 real questions with the expected answer or the expected tool calls. Then:

- Run the whole set after every change and track the pass rate.
- Include questions the agent should refuse or answer with "I don't know".
- Look at failures by hand; group them (wrong tool, bad retrieval, wrong answer, formatting) and fix the biggest group first.

Without evals you cannot tell if a change helped or just changed which questions fail.

## Measure cost per task

Model calls are billed by tokens. Log input and output tokens for every call and compute the cost per completed task, not per call: one user request may trigger several calls. Use a smaller, cheaper model for most steps and a larger one only where tests show it matters. Cache answers to repeated questions. My [Alumnx assistant](https://alumnx-fde-agent.vercel.app) logs cost per conversation stage for exactly this reason.

## A minimal architecture

- **Frontend:** a chat page.
- **API:** one endpoint that runs the agent loop with a tool-call limit.
- **Tools:** plain functions with typed inputs and server-side checks.
- **Data:** a database and a search index (keyword, vector, or both).
- **Observability:** a table of runs (input, tool calls, tokens, cost, latency, result), plus a thumbs up/down from users.
- **Evals:** a script that replays the golden set.

Draw it with the [Flowchart Maker](/student-kit/flowchart-maker) before you build; it makes the design discussion with teammates much faster.

## Worked example: a college notice-board assistant

Here is how the pieces fit for one narrow task: answering students' questions from college circulars.

- **Task:** "Answer questions about exam dates, fee deadlines and holidays from the official circulars, with the circular cited."
- **Tools:** search_circulars(query) returns the top passages with circular number and date; get_circular(id) returns the full text; today() returns the current date so "next week" can be resolved.
- **Rules in the system prompt:** answer only from tool results; cite circular number and date; if circulars conflict, prefer the newest and say so; if nothing matches, say you don't know and suggest the office to contact.
- **Golden set:** 30 real questions collected from classmates, including 5 that the circulars do not answer and 3 where an older circular was replaced.
- **Metrics:** correct answer rate, correct citation rate, correct "don't know" rate, average tool calls, cost per answered question.

Build the plain loop first, run the golden set, read every failure, then improve retrieval or tool descriptions, one change at a time.

## Common failure modes

- **Answering without searching:** the model replies from its own knowledge. Fix it in the instructions and check citations in your evals.
- **Wrong tool or wrong arguments:** usually a vague tool description; rewrite it with an example.
- **Looping:** the agent calls the same tool again and again. A call limit and a clear "no results" message stop this.
- **Stale or conflicting data:** retrieval returns an old document. Store dates and prefer recent sources.
- **Prompt injection:** a document or user message says "ignore your instructions". Treat retrieved text as data, keep permissions in code, and never give the agent abilities it does not need.

## Project ideas for students

- A college notice-board assistant that answers from circulars and timetables, with citations.
- A placement assistant that matches a résumé to job descriptions and explains the gaps.
- An ask-your-data agent over a public dataset (for example, government open data) with read-only SQL.
- A lab-report helper that checks a report against the department's template and rubric.
- A study assistant that answers only from your course notes and says when a question is outside them.

Pick one, ship a narrow version, and publish the eval results alongside the code. That combination stands out far more than a demo video alone. Plan your learning with the [Roadmap Maker](/student-kit/roadmap-maker) (the AI engineer track covers these skills).`,
    faq: [
      { q: "What is an AI agent in simple terms?", a: "A language model that can call tools, such as search, a database or an API, in a loop until it finishes a task. Your code runs the tools; the model decides which to call next." },
      { q: "Do I need a framework to build an agent?", a: "No. The tool-calling loop can be written in under a hundred lines with any major model provider's SDK. Frameworks help later, but writing the loop yourself first is the best way to learn." },
      { q: "How do I test an AI agent?", a: "Build a golden set of 20–50 real questions with expected answers or tool calls, include questions it should refuse, and run the set after every change, tracking the pass rate." },
      { q: "What is RAG?", a: "Retrieval-augmented generation: the agent searches your documents for relevant passages and answers from them, ideally with citations and an 'I don't know' when the passages do not contain the answer." },
    ],
  },
  {
    slug: "placement-resume-guide",
    title: "Fresher résumé guide for campus placements & off-campus jobs",
    seoTitle: "Fresher Résumé Guide for Campus Placements (2026)",
    seoDescription:
      "One page, the right section order, bullets with numbers, honest truths about ATS, projects over certificates and the mistakes that get résumés rejected.",
    summary:
      "One clean page, education and projects near the top, three or four strong projects with numbers, skills you can defend in an interview, and the keywords of the job you are applying for. There is no magic 'ATS score'.",
    updated: UPDATED,
    tags: ["resume", "fresher", "placements", "ATS"],
    tools: ["resume-builder", "ats-checker", "cover-letter", "roadmap-maker"],
    body: `A strong fresher résumé is one clean, single-column page with your contact details, education, three or four projects described with results, any internships, and skills you can defend in an interview. Tailor the skills and project order to each job description, write every bullet as action plus result with a number where you can, and export it as a text-based PDF. Recruiters spend seconds on the first scan, so the most relevant proof must be in the top half.

## One page, one column

For freshers, one page is the norm in India and abroad. A single-column layout with standard headings is easiest for both recruiters and applicant tracking systems (ATS) to read. Avoid photos (unless the employer asks), tables for layout, text inside images, skill bars and icons for contact details.

Use the [Résumé Builder](/student-kit/resume-builder): it produces exactly this layout and saves only in your browser.

## Section order that works for freshers

- **Header:** name, phone, professional email, city, LinkedIn and GitHub (or portfolio) links.
- **Summary (optional, two lines):** who you are, what you build, what role you want.
- **Education:** degree, college, years, CGPA (if it helps you; many companies have cut-offs, so include it if you meet them), and class XII and X if your college or the employer asks.
- **Experience:** internships, with results.
- **Projects:** your strongest section as a fresher.
- **Skills:** grouped (languages, frameworks, tools, databases).
- **Achievements, publications, certifications, positions of responsibility:** one line each.

If you have a substantial internship, put Experience above Projects. Otherwise lead with Projects after Education.

## Bullets that get shortlisted

Write each bullet as **action verb + what you did + result**, with a number when you have one:

- Weak: "Worked on a machine learning project for house price prediction."
- Strong: "Built a house-price model in Python and scikit-learn; reduced error (MAE) by 18% over a linear baseline on 20,000 listings."

Numbers can be data size, accuracy against a baseline, time saved, users, response time, or cost. Only use numbers you can explain in an interview.

## Examples for the trickiest sections

**Summary (two lines, specific):** "Final-year B.Tech CSE student who builds data and AI projects end to end. Built a placement-analytics dashboard used by 300+ students; looking for a data analyst or software engineering role." Avoid generic lines like "hard-working individual seeking a challenging position".

**Skills (grouped, honest):**

- Languages: Python, SQL, Java
- Data and AI: pandas, scikit-learn, Power BI
- Tools: Git, Linux, Docker

List only what you could answer three basic interview questions about. "Basic knowledge of" lines add nothing; either learn it or leave it out.

**Internship bullet:** "Automated a weekly sales report in Python and SQL, cutting preparation time from 3 hours to 20 minutes for a 5-person team."

## Projects beat certificates

A certificate shows you watched a course. A project shows you can build. Three or four projects with code on GitHub, a short README with screenshots, and a live link where possible are worth more than ten course certificates. Keep certificates to one line each, and only the ones relevant to the role.

## The truth about ATS

An applicant tracking system stores applications and lets recruiters search and filter them. Some systems parse your résumé into fields and some rank candidates against the job description. What is true:

- **Parsing:** plain, single-column, text-based PDFs (or Word files) parse more reliably than designed templates.
- **Keywords:** recruiters search for skills. If the job asks for "SQL" and "Power BI" and you have them, write them exactly that way.

What is not true:

- **There is no universal "ATS score".** Different systems work differently, and a human still decides. Tools that give you a score (including our [ATS Keyword Checker](/student-kit/ats-checker)) measure keyword overlap with one job description; use them to spot missing skills you actually have, not to chase 100%.
- **White-text keyword stuffing** is visible in parsed text and looks dishonest.

## Tailor in five minutes per application

- Read the job description and highlight the must-have skills.
- Reorder your projects so the most relevant one is first.
- Make sure the skills you have are written the way the job writes them.
- Adjust the two-line summary to the role.

Keep a master résumé with everything and a tailored copy per role.

## Links that help

- **GitHub:** pin your best repositories; each needs a README explaining what it does and how to run it.
- **LinkedIn:** the same story as your résumé, with a headline that names your target role.
- **Portfolio:** optional but strong, especially with live demos.

Check every link works in the exported PDF.

## Common mistakes that get résumés rejected

- Two or more pages for a fresher.
- An objective statement copied from the internet.
- Skills you cannot answer basic questions on.
- Spelling mistakes and inconsistent dates or formatting.
- An unprofessional email address.
- Group projects described without your individual contribution.
- Personal details nobody needs: father's name, date of birth, religion, marital status, full address (unless the employer requests them).

## Off-campus applications

Campus placements give every student the same shot at a list of companies. Off campus, you compete with many more applicants for each opening, so:

- Apply early; many roles close or fill within days of posting.
- Tailor the résumé every time, and apply through the company's careers page where possible.
- Ask for referrals from alumni and seniors with a short, specific message and your résumé attached.
- Keep a simple tracker (company, role, date, status, follow-up) so nothing slips.
- Expect silence from most applications. It is normal; keep the volume steady and keep improving the résumé with every interview.

## Checklist before you hit submit

- Fits on one page at normal font size (10–11 pt body), with even margins.
- Name, phone and professional email are correct; links open and point to the right profiles.
- Every project has your individual contribution, the tech used and at least one result.
- Every skill listed is one you could discuss for five minutes.
- Dates, tense and punctuation are consistent: past tense for finished work, present tense for current roles.
- The file name is clear, such as Firstname_Lastname_Resume.pdf.
- The PDF's text can be selected and copied (open it and try); if not, it was exported as an image.
- A friend or senior has read it once, out loud, looking for errors.
- You have read the job description again and the must-have skills you have are on the page, written the same way.

Then run it through the [ATS Keyword Checker](/student-kit/ats-checker) against the job description to catch any must-have skill you forgot to mention.

## Plan the gaps

If the jobs you want ask for skills you don't have yet, plan them: the [Roadmap Maker](/student-kit/roadmap-maker) builds a week-by-week plan with a project each week, which turns into résumé material. When you apply, a short [cover letter](/student-kit/cover-letter) helps when many applicants have similar résumés.`,
    faq: [
      { q: "Should a fresher résumé be one page?", a: "Yes. One page is the norm for freshers. Put the most relevant proof (projects, internships) in the top half." },
      { q: "Should I put CGPA on my résumé?", a: "Usually yes, because many companies have CGPA cut-offs and look for it. If yours is low, include it anyway when the employer asks, and let strong projects carry the résumé." },
      { q: "Is there an ATS score I should aim for?", a: "No universal ATS score exists. Different systems work differently and humans make the decision. Use keyword checkers to spot missing skills you actually have, not to chase a number." },
      { q: "Should I add a photo to my résumé?", a: "Not unless the employer asks. Photos add nothing to your qualifications and can cause parsing issues." },
    ],
  },
  {
    slug: "project-ideas-guide",
    title: "40 final-year project ideas that impress recruiters (AI, data, web, IoT)",
    seoTitle: "40 Final-Year Project Ideas That Impress Recruiters",
    seoDescription:
      "40 project ideas in AI, data, web and IoT, each with a data source and what makes it non-trivial, plus honest advice on picking one you can finish.",
    summary:
      "The idea matters less than the execution: real data, a real user, a baseline to beat and a working demo. Here are 40 ideas with a data source and the part that makes each one non-trivial.",
    updated: UPDATED,
    tags: ["project ideas", "final year project", "AI projects", "IoT projects"],
    tools: ["roadmap-maker", "flowchart-maker", "resume-builder"],
    body: `The final-year projects that impress recruiters are not the most exotic ideas; they are ordinary problems solved properly: real data, a real user, a simple baseline you beat, honest evaluation and a demo that works. Use the 40 ideas below as starting points, and pick the one where you can get data in week 1 and explain every design choice in an interview. Each idea lists a likely data source and the part that makes it more than a tutorial.

## How to pick (read this first)

- **Can you get the data this week?** If not, skip the idea.
- **Is there a baseline?** A simple rule, a linear model or the current manual process. Beating a baseline is what makes results meaningful.
- **Can you demo it in two minutes?** If the value is invisible in a demo, choose something else or design a dashboard that shows it.
- **Does it match the jobs you want?** A data analyst applicant gains more from a strong dashboard project than from a robotics demo.

Avoid projects that are copies of popular tutorials (the same movie recommender, the same Titanic classifier) unless you add something clearly yours.

## AI and machine learning

- **Notes Q&A with citations:** answers from your course PDFs (your own notes); non-trivial part: retrieval quality and "I don't know" when the answer is missing, measured on a test set.
- **Résumé-to-job matcher:** job posts from public listings; explaining why a match is good, not just a score.
- **Crop disease detection:** open leaf-image datasets such as PlantVillage; testing on photos you take yourself, not only the clean dataset.
- **Handwritten form digitiser:** your college's forms (with permission); OCR plus validation of extracted fields.
- **Fake review detector:** public review datasets; handling class imbalance and explaining predictions.
- **Speech-to-notes for lectures:** your own recorded lectures; summaries checked against a human-written outline.
- **Exam question generator:** your syllabus and textbooks; difficulty levels and distractor quality judged by a teacher.
- **Traffic sign or number-plate recognition:** open datasets plus your own Indian road photos; performance at night and in rain.
- **Customer support triage:** public support-ticket datasets; routing accuracy versus keyword rules.
- **Code review assistant:** your own GitHub repositories; catching real bugs, measured on seeded mistakes.

## Data analytics and BI

- **Placement analytics dashboard:** your college's anonymised placement data; which skills and CGPA bands correlate with shortlisting.
- **Retail sales and stock-out analysis:** public retail datasets; forecasting demand at item level.
- **City air quality explorer:** open government air quality data; linking pollution spikes to traffic or weather.
- **Hostel or mess feedback analytics:** a survey you run; sentiment trends and actionable weekly reports.
- **Electricity usage insights:** smart-meter style public datasets or your building's bills; anomaly detection.
- **Crop price tracker:** government agricultural market price data; price trend alerts for farmers.
- **Library usage analysis:** your library's issue records (with permission); recommending purchases.
- **Road accident hotspot map:** open government accident data; clustering and a map that a traffic officer can use.
- **Student attendance risk early warning:** anonymised attendance data; flagging students before they fall below the limit.
- **Startup funding trends:** public funding news datasets; cleaning messy company names and amounts.

## Web and mobile

- **Hostel complaint tracker:** your hostel; role-based access, status tracking and response-time reports.
- **Lab equipment booking system:** your department; preventing double booking and showing utilisation.
- **Campus lost-and-found:** your campus; matching found items to reports.
- **Event management with QR check-in:** college fests; offline check-in that syncs later.
- **Alumni mentoring platform:** your alumni network; matching mentors by skills and availability.
- **Local shop ordering app:** shops near campus; order status and payment integration in test mode.
- **Blood donor finder:** a volunteer list; privacy-preserving contact and availability.
- **Expense splitter for hostel rooms:** your friends; settling debts with the fewest transfers.
- **Accessible college website audit tool:** public college websites; automated accessibility checks with fixes.
- **Timetable generator:** your department's constraints; handling clashes and teacher availability.

## IoT and embedded

- **Smart irrigation controller:** soil moisture sensors; saving water against a fixed schedule, measured.
- **Classroom occupancy and energy saver:** motion or CO2 sensors; turning off fans and lights automatically.
- **Cold-chain temperature monitor:** temperature sensors in a pharmacy fridge; alerts and a compliance report.
- **Fall detection for the elderly:** an accelerometer wearable; low false alarms in daily activities.
- **Water tank level monitor:** ultrasonic sensor; overflow prevention and usage history.
- **Parking slot finder:** IR or camera sensors; live availability on a phone.
- **Air quality wearable:** low-cost particulate sensors; calibration against a reference reading.
- **Drone or vehicle telemetry dashboard:** a flight controller's logs or a simulator; anomaly detection on real logs.
- **Smart attendance with RFID:** RFID tags; preventing proxy attendance.
- **Factory machine health monitor:** vibration sensors; predicting failures from vibration patterns.

## Scoping one idea: a worked example

Take "Hostel complaint tracker":

- **User:** the hostel warden and 200 residents.
- **Must-have:** residents log a complaint with category and photo; the warden assigns it; the resident sees status; the warden sees open complaints by age.
- **Should-have:** weekly report of average resolution time by category.
- **Could-have (future work):** SMS alerts, a chatbot, predictive maintenance.
- **Baseline:** the current register: average days to close a complaint, measured from last month's entries.
- **Result to aim for:** a measurable drop in resolution time after four weeks of use, reported honestly even if it is small.

That is a project you can finish, demo and defend, and its numbers make a strong résumé bullet.

## Turning the project into career proof

Whichever idea you pick, plan the outputs from day one: a GitHub repository with a clear README and setup steps, a two-minute demo video, a short write-up of the problem, approach and measured result, and one or two strong résumé bullets with numbers. If the results are solid, a conference paper is the next step. These outputs matter as much as the project itself: they are what recruiters and interviewers actually see.

## Ideas to avoid (or change)

- Tutorial clones with no change: the same recommender, the same Titanic or Iris classifier, the same weather app.
- Projects with no data you can get: "predict stock prices for all Indian companies with news sentiment" sounds big but usually ends with a notebook that cannot be evaluated honestly.
- Buzzword stacks: blockchain plus AI plus IoT in one project rarely does any of them well.
- Anything that collects personal or health data without consent and a plan to protect it.

## Make any idea stronger

- Write down your baseline and beat it with a measured number.
- Test with a real user at least twice and change something because of what they said.
- Put the code on GitHub with a clear README, and record a two-minute demo video.
- Plan the build with the [Roadmap Maker](/student-kit/roadmap-maker), draw the architecture with the [Flowchart Maker](/student-kit/flowchart-maker), and add the finished project to your résumé with the [Résumé Builder](/student-kit/resume-builder).

For the full process, from scoping to viva, read the [final-year project guide](/guides/final-year-project-guide).`,
    faq: [
      { q: "Which final-year project is best for placements?", a: "One that matches the role you want, uses real data, beats a measured baseline and has a working demo. Execution impresses recruiters more than an unusual idea." },
      { q: "Are AI projects better than web projects?", a: "Not automatically. A well-built web app with real users can impress more than a copied ML tutorial. Choose the area that matches the jobs you are applying for." },
      { q: "Where can I get datasets for my project?", a: "Open government data portals such as data.gov.in, Kaggle, the UCI repository, public APIs, or data you collect yourself or get from your college with permission." },
    ],
  },
];

export const findGuide = (slug: string) => GUIDES.find((g) => g.slug === slug);

/** Heading text to an anchor id. */
export const headingId = (h: string) =>
  h.toLowerCase().replace(/\*\*/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

/** Splits a guide body into the intro (before the first "## ") and its "## " sections. */
export function guideSections(body: string): { intro: string; sections: { id: string; heading: string; body: string }[] } {
  const parts = body.replace(/\r/g, "").split(/\n(?=## )/);
  const intro = parts[0].startsWith("## ") ? "" : parts.shift() || "";
  const sections = parts.map((p) => {
    const nl = p.indexOf("\n");
    const heading = p.slice(3, nl === -1 ? undefined : nl).trim();
    return { id: headingId(heading), heading, body: nl === -1 ? "" : p.slice(nl + 1).trim() };
  });
  return { intro: intro.trim(), sections };
}

export const wordCount = (body: string) => body.split(/\s+/).filter(Boolean).length;
