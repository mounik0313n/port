"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Send, X } from "lucide-react";
import type { SiteContent } from "@/lib/types";
import { reply, type BotReply } from "@/lib/chatbot";
import { useChat } from "./ChatContext";
import { useDeferredMount } from "@/lib/useDeferredMount";

const ChatOrb = dynamic(() => import("@/components/three/ChatOrb"), {
  ssr: false,
  loading: () => <span className="block size-full rounded-full bg-accent" />,
});

type Msg = { from: "bot" | "me"; text: string; link?: BotReply["link"] };

export default function Chatbot({ bot }: { bot: SiteContent["chatbot"] }) {
  const { open, setOpen } = useChat();
  // The launcher's 3D orb waits until the page is idle or touched; a flat dot stands in until then.
  const orbReady = useDeferredMount(4000);
  const [msgs, setMsgs] = useState<Msg[]>([{ from: "bot", text: bot.greeting }]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight, behavior: "smooth" });
  }, [msgs, typing]);
  useEffect(() => {
    if (!open) return;
    setTimeout(() => inputRef.current?.focus(), 250);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  function send(text: string) {
    const t = text.trim();
    if (!t || typing) return;
    setMsgs((m) => [...m, { from: "me", text: t }]);
    setInput("");
    setTyping(true);
    const r = reply(t, bot);
    setTimeout(() => {
      setMsgs((m) => [...m, { from: "bot", text: r.text, link: r.link }]);
      setTyping(false);
    }, 450 + Math.min(900, r.text.length * 6));
  }

  return (
    <>
      <AnimatePresence>
        {!open && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0, opacity: 0 }}
            onClick={() => setOpen(true)}
            className="glass fixed bottom-4 right-4 z-50 flex items-center gap-2 !rounded-full py-1.5 pl-1.5 pr-4 sm:bottom-6 sm:right-6"
            aria-label="Ask me anything: open the chat assistant"
          >
            {orbReady || open ? <ChatOrb size={40} /> : <span aria-hidden className="block size-10 shrink-0 rounded-full bg-accent" />}
            <span className="text-sm font-medium">Ask me anything</span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog" aria-label={bot.name}
            initial={{ opacity: 0, y: 30, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ type: "spring", damping: 24, stiffness: 260 }}
            className="glass fixed inset-x-2 bottom-2 z-50 flex h-[min(620px,85dvh)] flex-col overflow-hidden !bg-white/75 sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-[400px]"
          >
            <div className="flex items-center gap-3 border-b border-white/70 p-3">
              <ChatOrb size={48} active={typing} />
              <div className="flex-1">
                <p className="text-sm font-semibold">{bot.name}</p>
                <p className="flex items-center gap-1.5 text-xs text-muted"><span className="size-1.5 rounded-full bg-emerald-500" />{typing ? "typing…" : "online · instant answers"}</p>
              </div>
              <button onClick={() => setOpen(false)} className="grid size-8 place-items-center rounded-full bg-ink text-white" aria-label="Close chat"><X className="size-4" /></button>
            </div>

            <div ref={list} className="flex-1 space-y-3 overflow-y-auto p-4" data-lenis-prevent aria-live="polite">
              {msgs.map((m, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={`flex ${m.from === "me" ? "justify-end" : ""}`}>
                  <div className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${m.from === "me" ? "rounded-br-md bg-ink text-white" : "rounded-bl-md border border-white bg-white/80"}`}>
                    {m.text}
                    {m.link && (
                      <a href={m.link.url} onClick={() => m.link!.url.startsWith("#") && setOpen(false)}
                        {...(m.link.url.endsWith(".pdf") ? { download: true } : m.link.url.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                        className="mt-2 flex w-fit items-center gap-1 rounded-full bg-accent-solid px-3 py-1 text-xs font-medium text-on-accent">
                        {m.link.label} <ArrowUpRight className="size-3" />
                      </a>
                    )}
                  </div>
                </motion.div>
              ))}
              {typing && (
                <div className="flex w-fit gap-1 rounded-2xl rounded-bl-md border border-white bg-white/80 px-4 py-3">
                  {[0, 1, 2].map((d) => <span key={d} className="size-1.5 animate-bounce rounded-full bg-ink/50" style={{ animationDelay: `${d * 0.15}s` }} />)}
                </div>
              )}
            </div>

            <div className="flex gap-1.5 overflow-x-auto px-3 pb-2" data-lenis-prevent>
              {bot.suggestions.map((s) => (
                <button key={s} onClick={() => send(s)} className="shrink-0 rounded-full border border-white bg-white/70 px-3 py-1 text-xs transition hover:border-accent hover:text-accent">{s}</button>
              ))}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex gap-2 border-t border-white/70 p-3">
              <input ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about projects, skills, CV…" aria-label="Your message"
                className="flex-1 rounded-full border border-white bg-white/80 px-4 py-2 text-sm outline-none focus:border-accent" />
              <button type="submit" className="grid size-10 place-items-center rounded-full bg-accent-solid text-on-accent" aria-label="Send"><Send className="size-4" /></button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
