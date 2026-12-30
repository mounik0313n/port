import type { Metadata } from "next";
import { content as c } from "@/lib/content";
import { getRepos } from "@/lib/github";
import { buildJsonLd } from "@/lib/schema";
import { ChatProvider } from "@/components/site/ChatContext";
import HeroClient from "@/components/site/HeroClient";
import TopBar from "@/components/site/TopBar";
import SmoothScroll from "@/components/site/SmoothScroll";
import Section from "@/components/site/Section";
import Projects from "@/components/site/Projects";
import Contact from "@/components/site/Contact";
import Chatbot from "@/components/site/Chatbot";
import Footer from "@/components/site/Footer";
import Marquee from "@/components/site/Marquee";
import ProductsSection from "@/components/site/ProductsSection";
import { Blog, CaseStudies } from "@/components/site/Writing";
import { About, Collaborations, Experience, Faq, MomentsSection, GitHubRepos, Highlights, Posts, Research, Skills } from "@/components/site/Sections";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
    types: {
      "text/plain": [
        { url: "/llms.txt", title: `${c.profile.name}: summary for AI assistants` },
        { url: "/llms-full.txt", title: `${c.profile.name}: full profile for AI assistants` },
      ],
    },
  },
};

export const revalidate = 3600; // refresh live GitHub data hourly

export default async function Home() {
  const repos = c.github.showLiveRepos ? await getRepos(c.github.username, c.github.hideRepos) : [];
  const visible = c.sections.filter((s) => s.visible);

  const render = (id: string, index: number) => {
    switch (id) {
      case "about": return <About key={id} c={c} index={index} />;
      case "experience": return <Experience key={id} c={c} index={index} />;
      case "projects":
        return (
          <Section key={id} id="projects" index={index} label="Projects" title="Selected work.">
            <Projects projects={c.projects} />
          </Section>
        );
      case "products": return <ProductsSection key={id} c={c} index={index} />;
      case "research": return <Research key={id} c={c} index={index} />;
      case "skills": return <Skills key={id} c={c} index={index} />;
      case "highlights": return <Highlights key={id} c={c} index={index} />;
      case "caseStudies": return <CaseStudies key={id} c={c} index={index} />;
      case "blog": return <Blog key={id} c={c} index={index} />;
      case "collaborations": return <Collaborations key={id} c={c} index={index} />;
      case "github": return <GitHubRepos key={id} c={c} index={index} repos={repos} />;
      case "posts": return <Posts key={id} c={c} index={index} />;
      case "faq": return <Faq key={id} c={c} index={index} />;
      case "moments": return <MomentsSection key={id} c={c} index={index} />;
      case "contact":
        return (
          <Section key={id} id="contact" index={index} label="Contact" title="Say hello.">
            <Contact c={c} />
          </Section>
        );
      default: return null;
    }
  };

  return (
    <ChatProvider>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildJsonLd(c)).replace(/</g, "\\u003c") }} />
      <SmoothScroll />
      <TopBar c={c} />
      <main>
        <HeroClient c={c} />
        <Marquee m={c.marquee} />
        {visible.map((s, i) => render(s.id, i + 1))}
      </main>
      <Footer c={c} />
      <Chatbot bot={c.chatbot} />
    </ChatProvider>
  );
}
