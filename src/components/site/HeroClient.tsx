"use client";
import type { SiteContent } from "@/lib/types";
import Hero from "./Hero";
import { useChat } from "./ChatContext";

export default function HeroClient({ c }: { c: SiteContent }) {
  const { setOpen } = useChat();
  return <Hero c={c} openChat={() => setOpen(true)} />;
}
