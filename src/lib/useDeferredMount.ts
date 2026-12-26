"use client";
import { useEffect, useState } from "react";

const WAKE_EVENTS = ["pointerdown", "pointermove", "keydown", "touchstart", "wheel", "scroll"] as const;

/**
 * Keeps heavy extras (the 3D scenes) off the critical path.
 * Returns true on the visitor's first interaction, or a few seconds after the page
 * has loaded and the browser is idle, whichever comes first. Text and buttons are
 * usable straight away; the 3D appears a moment later.
 */
export function useDeferredMount(delay = 3000) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let done = false;
    let timer: number | undefined;
    let idle: number | undefined;

    function cleanup() {
      WAKE_EVENTS.forEach((e) => window.removeEventListener(e, go));
      window.removeEventListener("load", arm);
      if (timer) window.clearTimeout(timer);
      if (idle !== undefined && "cancelIdleCallback" in window) window.cancelIdleCallback(idle);
    }
    function go() {
      if (done) return;
      done = true;
      cleanup();
      setReady(true);
    }
    function arm() {
      timer = window.setTimeout(() => {
        if ("requestIdleCallback" in window) idle = window.requestIdleCallback(go, { timeout: 2000 });
        else go();
      }, delay);
    }

    WAKE_EVENTS.forEach((e) => window.addEventListener(e, go, { passive: true }));
    if (document.readyState === "complete") arm();
    else window.addEventListener("load", arm, { once: true });
    return cleanup;
  }, [delay]);

  return ready;
}
