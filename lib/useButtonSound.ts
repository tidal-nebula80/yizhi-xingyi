"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const preferenceKey = "unfold.button-sound";

const cues = ["tap", "menu", "turn", "letter", "theme"] as const;
type Cue = (typeof cues)[number];

export function useButtonSound() {
  const [enabled, setEnabled] = useState(true);
  const audible = useRef(true);
  const clips = useRef(new Map<Cue, HTMLAudioElement>());
  const active = useRef<HTMLAudioElement | null>(null);

  const play = useCallback((cue: Cue = "tap") => {
    const clip = clips.current.get(cue);
    if (!audible.current || !clip) return;
    active.current?.pause();
    clip.currentTime = 0;
    active.current = clip;
    void clip.play().catch(() => {});
  }, []);

  useEffect(() => {
    const bank = clips.current;
    for (const cue of cues) {
      const clip = new Audio();
      clip.preload = "auto";
      clip.src = cue === "turn" ? "/sounds/turn.wav?v=paper-1" : `/sounds/${cue}.wav`;
      bank.set(cue, clip);
    }
    function readPreference() {
      try {
        audible.current = localStorage.getItem(preferenceKey) !== "off";
        if (!audible.current) active.current?.pause();
        setEnabled(audible.current);
      } catch { /* Keep the session preference when storage is unavailable. */ }
    }
    readPreference();
    const onStorage = (event: StorageEvent) => {
      if (event.key === preferenceKey || event.key === null) readPreference();
    };
    const onClick = (event: MouseEvent) => {
      if (!event.isTrusted || event.button !== 0 || !audible.current) return;
      const path = event.composedPath().filter((node): node is Element => node instanceof Element);
      if (path.some(node => node.matches('[inert], [data-sound-toggle], [data-motion-component="pixel-toggle"]'))) return;
      const button = path.find(node => node.matches('button, [role="button"], [role="menuitem"], [role="tab"], input[type="radio"], input[type="checkbox"]'));
      if (!button || button.matches(':disabled, [aria-disabled="true"]')) return;
      const tagged = path.find(node => node.hasAttribute("data-sound"))?.getAttribute("data-sound");
      if (tagged === "manual") return;
      if (tagged === "tap" || tagged === "menu" || tagged === "letter" || tagged === "turn") play(tagged);
      else if (path.some(node => node.matches('.room-dots'))) play("turn");
      else if (button.matches('[aria-expanded="false"]') && !button.matches('.date-trigger')) play("menu");
      else play();
    };
    window.addEventListener("storage", onStorage);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("storage", onStorage);
      document.removeEventListener("click", onClick, true);
      active.current?.pause();
      active.current = null;
      for (const clip of bank.values()) {
        clip.removeAttribute("src");
        clip.load();
      }
      bank.clear();
    };
  }, [play]);

  function toggle() {
    audible.current = !audible.current;
    setEnabled(audible.current);
    try { localStorage.setItem(preferenceKey, audible.current ? "on" : "off"); } catch { /* Session only. */ }
    if (audible.current) play();
    else active.current?.pause();
  }

  return { enabled, toggle, play };
}

