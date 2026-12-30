"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Bell, Pause, Play, RotateCcw, SkipForward } from "lucide-react";
import { useLocal } from "@/components/kit/useLocal";
import { STORAGE } from "@/lib/studentKit";
import { field, labelCls, panel, smallBtn } from "@/components/kit/ui";

type Mode = "focus" | "short" | "long";
type Settings = { focus: number; short: number; long: number; every: number; autoStart: boolean };
type Saved = { settings: Settings; task: string; today: { date: string; sessions: number; minutes: number } };

const MODES: Record<Mode, string> = { focus: "Focus", short: "Short break", long: "Long break" };
const initial: Saved = { settings: { focus: 25, short: 5, long: 15, every: 4, autoStart: false }, task: "", today: { date: "", sessions: 0, minutes: 0 } };

const dayKey = () => new Date().toLocaleDateString("en-CA");
const clampMin = (n: number) => Math.min(120, Math.max(1, Math.round(n) || 1));
const mmss = (ms: number) => {
  const t = Math.max(0, Math.ceil(ms / 1000));
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
};

export default function StudyTimer() {
  const [saved, setSaved] = useLocal<Saved>(STORAGE.timer, initial);
  const { settings } = saved;
  const [mode, setMode] = useState<Mode>("focus");
  const [running, setRunning] = useState(false);
  const [endAt, setEndAt] = useState(0);
  /** Time left while paused; null means the full length of the current mode. */
  const [paused, setPaused] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  const [cycle, setCycle] = useState(0);
  const [notify, setNotify] = useState<NotificationPermission | "unsupported">("default");
  const audio = useRef<AudioContext | null>(null);
  const baseTitle = useRef("");

  const lengthMs = useCallback((m: Mode) => settings[m] * 60_000, [settings]);
  const remaining = running ? Math.max(0, endAt - now) : paused ?? lengthMs(mode);
  const progress = 1 - remaining / lengthMs(mode);

  const isToday = saved.today.date === dayKey();
  const today = isToday ? saved.today : { sessions: 0, minutes: 0 };

  useEffect(() => {
    baseTitle.current = document.title;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read browser capability once after mount
    setNotify(typeof Notification === "undefined" ? "unsupported" : Notification.permission);
    return () => { document.title = baseTitle.current; };
  }, []);

  const chime = () => {
    const ctx = audio.current;
    if (!ctx) return;
    [0, 0.28].forEach((delay, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = i ? 880 : 660;
      const t = ctx.currentTime + delay;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.5);
    });
  };

  const goTo = useCallback((next: Mode, autoStart: boolean) => {
    setMode(next);
    setPaused(null);
    if (autoStart) {
      const t = Date.now();
      setNow(t);
      setEndAt(t + lengthMs(next));
      setRunning(true);
    } else setRunning(false);
  }, [lengthMs]);

  const nextAfter = (m: Mode, done: number): Mode => (m !== "focus" ? "focus" : done % Math.max(1, settings.every) === 0 ? "long" : "short");

  const finish = useRef<() => void>(() => {});
  const onFinish = () => {
    chime();
    let done = cycle;
    if (mode === "focus") {
      done = cycle + 1;
      setCycle(done);
      setSaved((prev) => {
        const base = prev.today.date === dayKey() ? prev.today : { date: dayKey(), sessions: 0, minutes: 0 };
        return { ...prev, today: { date: dayKey(), sessions: base.sessions + 1, minutes: base.minutes + settings.focus } };
      });
    }
    const next = nextAfter(mode, done);
    if (notify === "granted") {
      try { new Notification(`${MODES[mode]} done`, { body: `Next: ${MODES[next]}${saved.task ? ` · ${saved.task}` : ""}` }); } catch { /* some browsers need a service worker */ }
    }
    goTo(next, settings.autoStart);
  };

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (t >= endAt) finish.current();
    }, 250);
    return () => clearInterval(id);
  }, [running, endAt]);

  useEffect(() => {
    document.title = running ? `${mmss(remaining)} · ${MODES[mode]}` : baseTitle.current || document.title;
  }, [running, remaining, mode]);

  const start = () => {
    if (!audio.current) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AC) audio.current = new AC();
    }
    audio.current?.resume().catch(() => {});
    const t = Date.now();
    setNow(t);
    setEndAt(t + (paused ?? lengthMs(mode)));
    setRunning(true);
  };
  const pause = () => { setPaused(Math.max(0, endAt - Date.now())); setRunning(false); };
  const toggle = () => (running ? pause() : start());
  const reset = () => { setRunning(false); setPaused(null); };
  const skip = () => goTo(nextAfter(mode, mode === "focus" ? cycle + 1 : cycle), false);

  const toggleRef = useRef(toggle);
  // Keep the latest handlers for the interval and key listener without re-subscribing.
  useEffect(() => {
    finish.current = onFinish;
    toggleRef.current = toggle;
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== "Space" || e.repeat) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(el.tagName))) return;
      e.preventDefault();
      toggleRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const setSetting = (k: keyof Settings, v: number | boolean) => setSaved((prev) => ({ ...prev, settings: { ...prev.settings, [k]: v } }));
  const askNotify = async () => {
    if (typeof Notification === "undefined") return;
    setNotify(await Notification.requestPermission());
  };

  const R = 92;
  const C = 2 * Math.PI * R;

  return (
    <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
      <div className={`${panel} flex flex-col items-center gap-5`}>
        <div role="group" aria-label="Mode" className="inline-flex rounded-full border border-[var(--line)] p-1">
          {(Object.keys(MODES) as Mode[]).map((m) => (
            <button key={m} type="button" aria-pressed={mode === m} onClick={() => goTo(m, false)}
              className={`rounded-full px-3 py-1.5 text-sm transition ${mode === m ? "bg-ink text-[var(--bg)]" : "text-ink/70 hover:text-ink"}`}>{MODES[m]}</button>
          ))}
        </div>
        <div className="relative size-64">
          <svg viewBox="0 0 200 200" className="size-full -rotate-90" aria-hidden>
            <circle cx="100" cy="100" r={R} fill="none" stroke="var(--line)" strokeWidth="8" />
            <circle cx="100" cy="100" r={R} fill="none" stroke="var(--accent)" strokeWidth="8" strokeLinecap="round"
              strokeDasharray={C} strokeDashoffset={C * (1 - Math.min(1, Math.max(0, progress)))} className="motion-safe:transition-[stroke-dashoffset] motion-safe:duration-300" />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <p className="text-6xl font-semibold tracking-tight tabular-nums" role="timer" aria-live="off">{mmss(remaining)}</p>
            <p className="mt-1 text-sm text-muted">{MODES[mode]}</p>
          </div>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <button type="button" className="btn btn-accent" onClick={toggle}>{running ? <><Pause className="size-4" /> Pause</> : <><Play className="size-4" /> Start</>}</button>
          <button type="button" className="btn btn-ghost" onClick={reset}><RotateCcw className="size-4" /> Reset</button>
          <button type="button" className="btn btn-ghost" onClick={skip}><SkipForward className="size-4" /> Skip</button>
        </div>
        <p className="text-xs text-muted">Press Space to start or pause.</p>
        <label className={`${labelCls} w-full max-w-md`}>What are you working on?
          <input className={field} placeholder="e.g. DBMS unit 3 notes" value={saved.task} onChange={(e) => setSaved((prev) => ({ ...prev, task: e.target.value }))} />
        </label>
      </div>

      <div className="grid content-start gap-4">
        <div className={panel} aria-live="polite">
          <p className="label">Today on this device</p>
          <div className="mt-2 flex gap-8">
            <div><p className="text-3xl font-semibold tabular-nums">{today.sessions}</p><p className="text-sm text-muted">focus sessions</p></div>
            <div><p className="text-3xl font-semibold tabular-nums">{today.minutes}</p><p className="text-sm text-muted">minutes focused</p></div>
          </div>
          <p className="mt-3 text-xs text-muted tabular-nums">Round {(cycle % Math.max(1, settings.every)) + 1} of {settings.every} before a long break.</p>
        </div>
        <div className={`${panel} grid gap-3`}>
          <p className="label">Settings (minutes)</p>
          <div className="grid grid-cols-2 gap-3">
            {([["focus", "Focus"], ["short", "Short break"], ["long", "Long break"]] as const).map(([k, label]) => (
              <label key={k} className={labelCls}>{label}
                <input className={`${field} tabular-nums`} type="number" min={1} max={120} inputMode="numeric" value={settings[k]} onChange={(e) => setSetting(k, clampMin(Number(e.target.value)))} />
              </label>
            ))}
            <label className={labelCls}>Long break every
              <input className={`${field} tabular-nums`} type="number" min={1} max={12} inputMode="numeric" value={settings.every} onChange={(e) => setSetting("every", Math.min(12, Math.max(1, Math.round(Number(e.target.value)) || 1)))} />
            </label>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" className="size-4 accent-[var(--accent)]" checked={settings.autoStart} onChange={(e) => setSetting("autoStart", e.target.checked)} />
            Start the next block automatically
          </label>
          {notify !== "unsupported" && (
            notify === "granted"
              ? <p className="text-xs text-muted">Notifications are on.</p>
              : <button type="button" className={`${smallBtn} justify-self-start`} onClick={askNotify} disabled={notify === "denied"}>
                  <Bell className="size-3.5" /> {notify === "denied" ? "Notifications blocked in browser settings" : "Enable notifications"}
                </button>
          )}
        </div>
      </div>
    </div>
  );
}
