"use client";

import { flushSync } from "react-dom";

let active: ViewTransition | undefined;

/** Native snapshots keep a photo connected to its card. Unsupported browsers update directly. */
export function changeView(update: () => void) {
  if (!document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.visibilityState !== "visible") {
    update();
    return;
  }
  active?.skipTransition();
  const next = document.startViewTransition(() => flushSync(update));
  active = next;
  void next.finished.catch(() => {}).finally(() => { if (active === next) active = undefined; });
}
