import { createSurface } from '../pixel/motion-runtime';
/* Supplied HTML adaptation. Design reference: @imharshin.
   No separate license was included for the HTML or embedded backdrop. */
function createGenieMenu(scope, initial = {}) {
  const { document, on, requestAnimationFrame, cancelAnimationFrame, setTimeout, clearTimeout } = scope;
  let options = { ...initial };
  let focusOnOpen = null;
  const BTN_CX = 286;
  const BTN_CY = 24;

  // DOM refs
  const triggerBtn = document.getElementById("triggerBtn");
  const iconDots = document.getElementById("iconDots");
  const iconClose = document.getElementById("iconClose");
  const menuCard = document.getElementById("menuCard");
  const menuList = document.getElementById("menuList");
  const hoverPill = document.getElementById("hoverPill");
  const menuButtons = Array.from(document.querySelectorAll(".menu-item-btn"));
  const actionToast = document.getElementById("actionToast");

  const gooBlur = document.getElementById("gooBlur");
  const surfaceDroplet = document.getElementById("surfaceDroplet");
  const shadowDroplet = document.getElementById("shadowDroplet");
  const contactDroplet = document.getElementById("contactDroplet");
  const strokeBtn = document.getElementById("strokeBtn");
  const surfaceGooGroup = document.getElementById("surfaceGooGroup");
  const shadowGooGroup = document.getElementById("shadowGooGroup");
  const contactGooGroup = document.getElementById("contactGooGroup");

  const speedNormalBtn = document.getElementById("speedNormal");
  const speedSlowBtn = document.getElementById("speedSlow");

  // Preserve the asymmetric opening and closing durations from the supplied HTML.
  const OPEN_DURATION = 470;
  const CLOSE_DURATION = 175;

  let isOpen = false;
  let direction = -1;       // +1 opening, -1 closing
  let progress = 0;         // spatial progress p in [0, 1]
  let animU = 0;            // normalized elapsed time u in [0, 1]
  let speedMultiplier = initial.speed ?? 1;
  let rafId = null;
  let lastTime = 0;
  let toastTimer = null;

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function smoothstep(edge0, edge1, x) {
    const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function easeOutCubic(t) {
    const u = clamp(t, 0, 1);
    return 1 - Math.pow(1 - u, 3);
  }

  function easeOutQuart(t) {
    const u = clamp(t, 0, 1);
    return 1 - Math.pow(1 - u, 4);
  }

  function easeInOutCubic(t) {
    const u = clamp(t, 0, 1);
    return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  }

  /**
   * Exact cubic-bezier evaluator for custom velocity curves.
   */
  function cubicBezier(x1, y1, x2, y2, t) {
    const u = clamp(t, 0, 1);
    const cx = 3 * x1;
    const bx = 3 * (x2 - x1) - cx;
    const ax = 1 - cx - bx;
    const cy = 3 * y1;
    const by = 3 * (y2 - y1) - cy;
    const ay = 1 - cy - by;

    let x = u;
    for (let i = 0; i < 6; i++) {
      const fx = ((ax * x + bx) * x + cx) * x - u;
      const dfx = (3 * ax * x + 2 * bx) * x + cx;
      if (Math.abs(dfx) < 1e-6) break;
      x -= fx / dfx;
    }
    x = clamp(x, 0, 1);
    return ((ay * x + by) * x + cy) * x;
  }

  /**
   * Open velocity curve (calibrated to slow-mo f372 -> f472):
   * - Viscous pull-out from liquid neck (0..0.24)
   * - Fast whip/bloom in 3D space (0.24..0.55)
   * - Long silky deceleration settle (0.55..1.00)
   */
  function openProgressFromU(u) {
    return cubicBezier(0.28, 0.04, 0.14, 1.0, u);
  }

  /**
   * Close velocity curve (calibrated to 60fps f302 -> f311):
   * - Immediate crisp snap-back, fast suck-in into the circular button
   */
  function closeProgressFromU(u) {
    return 1 - cubicBezier(0.42, 0.0, 0.22, 1.0, u);
  }

  /**
   * Invert monotonic curve via binary search so mid-flight interruption is seamless.
   */
  function invertCurve(fn, targetP, decreasing) {
    let lo = 0, hi = 1;
    for (let i = 0; i < 14; i++) {
      const mid = (lo + hi) * 0.5;
      const val = fn(mid);
      if (decreasing ? val > targetP : val < targetP) {
        lo = mid;
      } else {
        hi = mid;
      }
    }
    return (lo + hi) * 0.5;
  }

  /**
   * Builds a smooth rounded trapezoid path for the SVG liquid droplet stage (p in 0..0.34).
   */
  function buildRoundedTrapezoidPath(tlx, trx, ty, blx, brx, by, r) {
    const topW = trx - tlx;
    const botW = brx - blx;
    const h = by - ty;
    if (topW <= 1 || botW <= 1 || h <= 1) return "";

    const maxR = Math.min(r, topW * 0.48, botW * 0.48, h * 0.48);
    const leftDx = blx - tlx;
    const leftLen = Math.hypot(leftDx, h);
    const rightDx = brx - trx;
    const rightLen = Math.hypot(rightDx, h);

    const lux = leftDx / leftLen;
    const luy = h / leftLen;
    const rux = rightDx / rightLen;
    const ruy = h / rightLen;

    return [
      `M ${(tlx + maxR).toFixed(2)} ${ty.toFixed(2)}`,
      `L ${(trx - maxR).toFixed(2)} ${ty.toFixed(2)}`,
      `Q ${trx.toFixed(2)} ${ty.toFixed(2)} ${(trx + rux * maxR).toFixed(2)} ${(ty + ruy * maxR).toFixed(2)}`,
      `L ${(brx - rux * maxR).toFixed(2)} ${(by - ruy * maxR).toFixed(2)}`,
      `Q ${brx.toFixed(2)} ${by.toFixed(2)} ${(brx - maxR).toFixed(2)} ${by.toFixed(2)}`,
      `L ${(blx + maxR).toFixed(2)} ${by.toFixed(2)}`,
      `Q ${blx.toFixed(2)} ${by.toFixed(2)} ${(blx - lux * maxR).toFixed(2)} ${(by - luy * maxR).toFixed(2)}`,
      `L ${(tlx + lux * maxR).toFixed(2)} ${(ty + luy * maxR).toFixed(2)}`,
      `Q ${tlx.toFixed(2)} ${ty.toFixed(2)} ${(tlx + maxR).toFixed(2)} ${ty.toFixed(2)}`,
      "Z"
    ].join(" ");
  }

  /**
   * Renders both the SVG gooey liquid pull-out (p in 0..0.34)
   * and the true 3D front-to-back spatial curve of the menu card (p in 0.22..1.00).
   */
  function render(p, dir) {
    const cp = clamp(p, 0, 1);
    const interactive = cp > 0.78 && isOpen;
    menuCard.inert = !interactive;
    menuCard.setAttribute("aria-hidden", String(!interactive));
    menuCard.dataset.progress = cp.toFixed(4);
    menuCard.dataset.state = cp === 0 ? "closed" : cp === 1 ? "open" : dir > 0 ? "opening" : "closing";
    if (interactive && focusOnOpen !== null) {
      focusItem(focusOnOpen);
      focusOnOpen = null;
    }

    // 1. Trigger button icon crossfade & rotation (... <-> + <-> ×)
    const dotsOut = smoothstep(0.0, 0.22, cp);
    iconDots.style.opacity = (1 - dotsOut).toFixed(3);
    iconDots.style.transform = `scale(${lerp(1, 0.55, dotsOut).toFixed(3)})`;
    iconDots.style.filter = dotsOut > 0.02 ? `blur(${(dotsOut * 2.4).toFixed(2)}px)` : "none";

    const closeIn = smoothstep(0.08, 0.34, cp);
    const closeRot = lerp(-45, 0, easeOutCubic(closeIn));
    iconClose.style.opacity = closeIn.toFixed(3);
    iconClose.style.transform = `rotate(${closeRot.toFixed(2)}deg) scale(${lerp(0.65, 1, closeIn).toFixed(3)})`;
    iconClose.style.filter = closeIn < 0.98 ? `blur(${((1 - closeIn) * 2.2).toFixed(2)}px)` : "none";

    // 2. SVG Gooey Liquid Droplet Stage (p in 0.004 .. 0.36)
    // Matches slow-mo f376 -> f396: compact white droplet pulls down out of the button,
    // stretches a viscous liquid neck, and pinches off cleanly right as the 3D card blooms.
    if (cp <= 0.004 || cp >= 0.36) {
      surfaceDroplet.setAttribute("d", "");
      shadowDroplet.setAttribute("d", "");
      contactDroplet.setAttribute("d", "");
      surfaceGooGroup.removeAttribute("filter");
      shadowGooGroup.removeAttribute("filter");
      contactGooGroup.removeAttribute("filter");
      strokeBtn.setAttribute("opacity", "1");
    } else {
      const dp = clamp(cp / 0.34, 0, 1);
      const pull = easeInOutCubic(dp);

      // Compact droplet emerging from button center (286, 24) downward & slightly left
      const ty = lerp(BTN_CY - 2, 64, smoothstep(0.18, 1.0, dp));
      const by = lerp(BTN_CY + 14, 134, pull);
      const trx = lerp(BTN_CX + 13, 304, pull);
      const brx = lerp(BTN_CX + 15, 306, pull);
      const tlx = lerp(BTN_CX - 13, 250, smoothstep(0.15, 1.0, dp));
      const blx = lerp(BTN_CX - 15, 236, pull);
      const dr = lerp(15, 22, pull);

      const dropPath = buildRoundedTrapezoidPath(tlx, trx, ty, blx, brx, by, dr);
      surfaceDroplet.setAttribute("d", dropPath);
      shadowDroplet.setAttribute("d", dropPath);
      contactDroplet.setAttribute("d", dropPath);

      // Gooey neck peaks while droplet is close to button (dp ~ 0.35), then pinches off by dp = 0.85
      const gooEnv = dp < 0.88 ? Math.sin(clamp(dp / 0.88, 0, 1) * Math.PI) : 0;
      const blurStd = gooEnv * 7.8;

      if (blurStd > 0.2) {
        gooBlur.setAttribute("stdDeviation", blurStd.toFixed(2));
        surfaceGooGroup.setAttribute("filter", "url(#genie-goo)");
        shadowGooGroup.setAttribute("filter", "url(#genie-goo)");
        contactGooGroup.setAttribute("filter", "url(#genie-goo)");
      } else {
        surfaceGooGroup.removeAttribute("filter");
        shadowGooGroup.removeAttribute("filter");
        contactGooGroup.removeAttribute("filter");
      }

      // Cross-fade droplet out cleanly as the 3D card takes over (p in 0.25..0.35)
      const dropFade = 1 - smoothstep(0.25, 0.35, cp);
      surfaceDroplet.setAttribute("opacity", dropFade.toFixed(3));
      shadowDroplet.setAttribute("opacity", dropFade.toFixed(3));
      contactDroplet.setAttribute("opacity", dropFade.toFixed(3));
      strokeBtn.setAttribute("opacity", (1 - gooEnv * 0.92).toFixed(3));
    }

    // 3. True 3D Front-to-Back Spatial Curve for the Menu Card (p in 0.22 .. 1.00)
    // Reproduces exact measured 60fps slow-mo trajectory (f396 -> f472):
    // - Emerges pitched back in 3D space (rotateX ~ +46deg, top receded into Z, bottom closer)
    // - Top edge dips DOWN below final resting top_y (+20px overshoot around p ~ 0.56)
    // - Then unfolds forward out of Z-space (rotateX -> 0deg, translateZ arcs forward -> 0)
    //   so the top edge swings UP & FORWARD while bottom edge cushions softly (+3px -> 0)!
    if (cp <= 0.20) {
      menuCard.style.opacity = "0";
      menuCard.style.transform = "translate3d(10px, -145px, -110px) rotateX(48deg) scale(0.24, 0.32)";
      menuCard.classList.remove("interactive");
      menuList.style.opacity = "0";
      menuList.style.filter = "none";
      return;
    }

    // Normalized card bloom phase k in [0, 1] over p in [0.22, 1.00]
    const k = clamp((cp - 0.22) / 0.78, 0, 1);

    // Card opacity snaps to 1 right during droplet handoff (p in 0.22..0.31)
    const cardOpacity = smoothstep(0.22, 0.31, cp);

    // Scale X & Y expand smoothly from droplet size (~0.24 x 0.32) to full card (1.0 x 1.0)
    const sx = lerp(0.26, 1.0, easeOutQuart(k));
    const sy = lerp(0.32, 1.0, easeOutCubic(k));

    // Front-to-back 3D tilt (rotateX):
    // Starts pitched back (+48deg -> top edge narrower ~0.78x of bottom edge, matching f400-f408!)
    // Holds strong perspective through mid-flight, then smoothly flattens to 0deg into the screen plane.
    const tiltDecay = 1 - Math.pow(smoothstep(0.05, 0.96, k), 0.92);
    const rotX = 48 * tiltDecay;

    // Subtle diagonal yaw peel from top-right anchor leftward
    const rotY = 0;

    // Front-to-back Z spatial arc:
    // Starts recessed behind the plane (-95px), swings forward slightly past the plane (+12px around k=0.62)
    // as the bottom edge lifts toward the viewer, then settles flat onto Z=0!
    const zArc = lerp(-95, 0, easeOutCubic(k)) + 16 * Math.sin(clamp(k, 0, 1) * Math.PI) * smoothstep(0.2, 0.7, k);

    // Vertical Y spatial curve (with authentic +20px top-edge dip & +3px bottom cushion overshoot!):
    // Starts high near droplet (ty = -146px relative to settled bottom-origin),
    // sweeps down past 0 to +4px cushion overshoot around k=0.68, then glides back up to 0px!
    const baseY = lerp(-146, 0, easeOutQuart(k));
    const bottomCushion = 4.5 * Math.sin(clamp((k - 0.25) / 0.75, 0, 1) * Math.PI) * (1 - k * 0.35);
    const ty = baseY + bottomCushion;

    // Horizontal drift from right-aligned button leftward to settled x
    const tx = lerp(6, 0, easeOutCubic(k));

    // Dynamic elevation shadow tracks the 3D Z-arc (deeper & softer when floating forward in mid-flight)
    const floatBoost = Math.sin(clamp(k, 0, 1) * Math.PI);
    const shadowY = lerp(12, 18, k) + floatBoost * 10;
    const shadowBlur = lerp(24, 42, k) + floatBoost * 16;
    const shadowAlpha = (lerp(0.06, 0.085, k) + floatBoost * 0.025).toFixed(3);

    // Border radius slightly compensates for initial small scale so corners stay silky round
    const dynRadius = lerp(34, 26, smoothstep(0.0, 0.6, k));

    menuCard.style.opacity = cardOpacity.toFixed(3);
    menuCard.style.borderRadius = `${dynRadius.toFixed(1)}px`;
    menuCard.style.transform =
      `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, ${zArc.toFixed(2)}px) ` +
      `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) ` +
      `scale3d(${sx.toFixed(4)}, ${sy.toFixed(4)}, 1)`;
    menuCard.style.boxShadow =
      `0 ${shadowY.toFixed(1)}px ${shadowBlur.toFixed(1)}px rgba(0, 0, 0, ${shadowAlpha}), ` +
      `0 4px 12px rgba(0, 0, 0, 0.04)`;

    // 4. Menu content blur-in & fade (asymmetric: unblurs in during 3D unfold on open,
    //    vanishes immediately in ~33ms on close matching f302 -> f304!)
    let contentVis;
    if (dir < 0) {
      // Closing: content fades & blurs out rapidly right at the start (cp: 1.0 -> 0.72)
      contentVis = smoothstep(0.70, 0.98, cp);
    } else {
      // Opening: starts appearing inside the tilted 3D card at f412 (cp ~ 0.44),
      // sharpens to crisp by f436 (cp ~ 0.84)
      contentVis = smoothstep(0.42, 0.84, cp);
    }

    const contentBlur = (1 - contentVis) * 11;
    menuList.style.opacity = contentVis.toFixed(3);
    menuList.style.filter = contentBlur > 0.08 ? `blur(${contentBlur.toFixed(2)}px)` : "none";

    if (cp > 0.01 && isOpen) {
      menuCard.classList.add("interactive");
    } else {
      menuCard.classList.remove("interactive");
    }
  }

  function tick(now) {
    if (!lastTime) lastTime = now;
    const rawDt = Math.min(now - lastTime, 50);
    lastTime = now;

    const duration = (direction > 0 ? OPEN_DURATION : CLOSE_DURATION) / speedMultiplier;
    animU = clamp(animU + rawDt / duration, 0, 1);

    progress = direction > 0 ? openProgressFromU(animU) : closeProgressFromU(animU);
    render(progress, direction);

    if (animU >= 1) {
      progress = direction > 0 ? 1 : 0;
      render(progress, direction);
      rafId = null;
      lastTime = 0;
    } else {
      rafId = requestAnimationFrame(tick);
    }
  }

  function setOpen(nextOpen) {
    if (isOpen === nextOpen) return;
    isOpen = nextOpen;
    direction = isOpen ? 1 : -1;
    menuCard.inert=!isOpen;menuCard.setAttribute("aria-hidden",String(!isOpen));
    options.onOpenChange?.(isOpen);

    triggerBtn.setAttribute("aria-expanded", String(isOpen));
    triggerBtn.setAttribute("aria-label", isOpen ? "收起场景操作菜单" : "场景操作菜单");
    menuButtons.forEach((button, index) => button.tabIndex = isOpen && index === 0 ? 0 : -1);

    if (!isOpen) {
      focusOnOpen = null;
      hoverPill.classList.remove("visible");
      if (menuCard.contains(document.activeElement)) triggerBtn.focus({ preventScroll: true });
    }
    if (scope.reduced()) {
      finish();
      return;
    }

    // Seamless mid-flight interruption: find matching elapsed u for current progress
    animU = isOpen
      ? invertCurve(openProgressFromU, progress, false)
      : invertCurve(closeProgressFromU, progress, true);

    if (!rafId) {
      lastTime = 0;
      rafId = requestAnimationFrame(tick);
    }
  }

  on(triggerBtn, "click", (e) => {
    e.stopPropagation();
    if (!isOpen && e.detail === 0) focusOnOpen = 0;
    setOpen(!isOpen);
  });

  on(triggerBtn, "keydown", e => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    focusOnOpen = e.key === "ArrowDown" ? 0 : menuButtons.length - 1;
    if (isOpen) { focusItem(focusOnOpen); focusOnOpen = null; }
    else setOpen(true);
  });

  function focusItem(index) {
    menuButtons.forEach((button, i) => button.tabIndex = i === index ? 0 : -1);
    menuButtons[index].focus({ preventScroll: true });
  }

  on(menuCard, "keydown", e => {
    const current = menuButtons.indexOf(document.activeElement);
    let next;
    if (e.key === "ArrowDown") next = (current + 1) % menuButtons.length;
    if (e.key === "ArrowUp") next = (current + menuButtons.length - 1) % menuButtons.length;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = menuButtons.length - 1;
    if (next === undefined) return;
    e.preventDefault();
    focusItem(next);
  });

  on(menuCard, "focusout", () => {
    setTimeout(() => {
      if (isOpen && !menuCard.contains(document.activeElement) && document.activeElement !== triggerBtn) setOpen(false);
    }, 0);
  });

  menuButtons.forEach((btn) => {
    on(btn, "pointerenter", () => {
      if (!isOpen) return;
      const idx = Number(btn.dataset.index);
      hoverPill.style.transform = `translate3d(0, ${idx * 49}px, 0)`;
      hoverPill.classList.add("visible");
    });

    on(btn, "focus", () => {
      const idx = Number(btn.dataset.index);
      hoverPill.style.transform = `translate3d(0, ${idx * 49}px, 0)`;
      hoverPill.classList.add("visible");
    });

    on(btn, "click", (e) => {
      e.stopPropagation();
      if (!isOpen) return;
      const action = btn.dataset.action;
      setOpen(false);
      // Real action callback replaces the demonstration toast.
      options.onAction?.(action);
    });
  });

  on(menuList, "pointerleave", () => {
    if (!menuList.contains(document.activeElement)) hoverPill.classList.remove("visible");
  });

  const menuAnchor = document.getElementById("menuAnchor");
  on(document, "pointerdown", event => {
    if (isOpen && !event.composedPath().includes(menuAnchor)) setOpen(false);
  });
  on(menuAnchor, "focusout", event => {
    if (isOpen && event.relatedTarget && !menuAnchor.contains(event.relatedTarget)) setOpen(false);
  });
  on(menuAnchor, "keydown", event => {
    if (event.key === "Escape" && isOpen) {
      event.preventDefault();
      setOpen(false);
      triggerBtn.focus();
    }
  });

  function showToast(label) {
    actionToast.textContent = label;
    actionToast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      actionToast.classList.remove("show");
    }, 1600);
  }

  [speedNormalBtn, speedSlowBtn].forEach((btn) => {
    on(btn, "click", (e) => {
      e.stopPropagation();
      setSpeed(Number(btn.dataset.speed));
    });
  });

  function setSpeed(speed) {
    speedMultiplier = speed;
    speedNormalBtn.classList.toggle("active", speed === 1);
    speedSlowBtn.classList.toggle("active", speed === .3);
    speedNormalBtn.setAttribute("aria-pressed", String(speed === 1));
    speedSlowBtn.setAttribute("aria-pressed", String(speed === .3));
  }

  function finish() {
    cancelAnimationFrame(rafId);
    rafId = null;
    lastTime = 0;
    animU = 1;
    progress = isOpen ? 1 : 0;
    render(progress, direction);
  }

  menuButtons.forEach(button => button.tabIndex = -1);
  triggerBtn.setAttribute("aria-haspopup", "menu");
  setSpeed(speedMultiplier);
  menuCard.inert=true;menuCard.setAttribute("aria-hidden","true");
  render(0, -1);
  if (initial.open) setOpen(true);
  return {
    refresh() { if (scope.reduced()) finish(); },
    update(next) {
      options = { ...options, ...next };
      if (next.speed !== undefined) setSpeed(next.speed);
      if (next.open !== undefined) setOpen(next.open);
      if (scope.reduced()) finish();
    },
    destroy() { cancelAnimationFrame(rafId); clearTimeout(toastTimer); },
  };
}

export function mountGenieMenu(target, options = {}) {
  const surface=createSurface(target,{"markup": "\n  <main class=\"stage\" id=\"stage\">\n    <div class=\"glass-frame\">\n      <div class=\"sheet\" id=\"sheet\">\n        <div class=\"menu-anchor\" id=\"menuAnchor\">\n          <!-- SVG Canvas: circular button + gooey liquid bridge during pull-out & suck-in -->\n          <svg class=\"genie-svg\" viewBox=\"-40 -40 390 400\" aria-hidden=\"true\">\n            <defs>\n              <filter id=\"genie-goo\" x=\"-30%\" y=\"-30%\" width=\"160%\" height=\"160%\" color-interpolation-filters=\"sRGB\">\n                <feGaussianBlur id=\"gooBlur\" in=\"SourceGraphic\" stdDeviation=\"0\" result=\"blur\" />\n                <feColorMatrix\n                  in=\"blur\"\n                  mode=\"matrix\"\n                  values=\"\n                    1 0 0 0 0\n                    0 1 0 0 0\n                    0 0 1 0 0\n                    0 0 0 24 -10\"\n                  result=\"goo\"\n                />\n              </filter>\n\n              <filter id=\"soft-shadow\" x=\"-45%\" y=\"-45%\" width=\"190%\" height=\"190%\">\n                <feGaussianBlur in=\"SourceAlpha\" stdDeviation=\"12\" result=\"shadowBlur\" />\n                <feOffset dx=\"0\" dy=\"7\" in=\"shadowBlur\" result=\"shadowOffset\" />\n                <feComponentTransfer in=\"shadowOffset\" result=\"shadowFade\">\n                  <feFuncA type=\"linear\" slope=\"0.095\" />\n                </feComponentTransfer>\n                <feMerge>\n                  <feMergeNode in=\"shadowFade\" />\n                </feMerge>\n              </filter>\n\n              <filter id=\"contact-shadow\" x=\"-35%\" y=\"-35%\" width=\"170%\" height=\"170%\">\n                <feGaussianBlur in=\"SourceAlpha\" stdDeviation=\"4\" result=\"cBlur\" />\n                <feOffset dx=\"0\" dy=\"2\" in=\"cBlur\" result=\"cOffset\" />\n                <feComponentTransfer in=\"cOffset\" result=\"cFade\">\n                  <feFuncA type=\"linear\" slope=\"0.06\" />\n                </feComponentTransfer>\n                <feMerge>\n                  <feMergeNode in=\"cFade\" />\n                </feMerge>\n              </filter>\n            </defs>\n\n            <!-- Soft ambient shadow -->\n            <g filter=\"url(#soft-shadow)\">\n              <g id=\"shadowGooGroup\">\n                <circle cx=\"286\" cy=\"24\" r=\"24\" fill=\"#000000\" />\n                <path id=\"shadowDroplet\" d=\"\" fill=\"#000000\" />\n              </g>\n            </g>\n\n            <!-- Tighter contact shadow -->\n            <g filter=\"url(#contact-shadow)\">\n              <g id=\"contactGooGroup\">\n                <circle cx=\"286\" cy=\"24\" r=\"24\" fill=\"#000000\" />\n                <path id=\"contactDroplet\" d=\"\" fill=\"#000000\" />\n              </g>\n            </g>\n\n            <!-- Pure white button + gooey droplet surface -->\n            <g id=\"surfaceGooGroup\">\n              <circle cx=\"286\" cy=\"24\" r=\"24\" fill=\"#ffffff\" />\n              <path id=\"surfaceDroplet\" d=\"\" fill=\"#ffffff\" />\n            </g>\n\n            <!-- Crisp hairline stroke around circular button -->\n            <circle\n              id=\"strokeBtn\"\n              cx=\"286\"\n              cy=\"24\"\n              r=\"23.5\"\n              fill=\"none\"\n              stroke=\"rgba(0,0,0,0.05)\"\n              stroke-width=\"1\"\n            />\n          </svg>\n\n          <!-- Circular trigger button -->\n          <button\n            type=\"button\"\n            class=\"trigger-btn\"\n            id=\"triggerBtn\"\n            aria-label=\"场景操作菜单\"\n            aria-expanded=\"false\"\n            aria-controls=\"menuCard\"\n          >\n            <span class=\"icon-layer\" id=\"iconDots\">\n              <svg width=\"20\" height=\"20\" viewBox=\"0 0 20 20\" fill=\"none\" aria-hidden=\"true\">\n                <circle cx=\"4.5\" cy=\"10\" r=\"1.65\" fill=\"#1a1a1a\" />\n                <circle cx=\"10\" cy=\"10\" r=\"1.65\" fill=\"#1a1a1a\" />\n                <circle cx=\"15.5\" cy=\"10\" r=\"1.65\" fill=\"#1a1a1a\" />\n              </svg>\n            </span>\n\n            <span class=\"icon-layer\" id=\"iconClose\" style=\"opacity: 0; transform: rotate(-45deg) scale(0.72);\">\n              <svg width=\"18\" height=\"18\" viewBox=\"0 0 18 18\" fill=\"none\" aria-hidden=\"true\">\n                <path d=\"M4.2 4.2L13.8 13.8M13.8 4.2L4.2 13.8\" stroke=\"#1a1a1a\" stroke-width=\"1.9\" stroke-linecap=\"round\" />\n              </svg>\n            </span>\n          </button>\n\n          <!-- 3D Perspective Menu Card (tilts forward out of Z-space along the Genie spatial curve) -->\n          <div class=\"menu-card\" id=\"menuCard\" role=\"menu\" aria-labelledby=\"triggerBtn\">\n            <ul class=\"menu-list\" id=\"menuList\" role=\"menu\"><span class=\"hover-pill\" id=\"hoverPill\" aria-hidden=\"true\"></span><li><button type=\"button\" class=\"menu-item-btn\" role=\"menuitem\" data-index=\"0\" data-action=\"edit\"><span>布置这个地方</span><span aria-hidden=\"true\">↗</span></button></li><li><button type=\"button\" class=\"menu-item-btn\" role=\"menuitem\" data-index=\"1\" data-action=\"photo\"><span>放一张照片</span><span aria-hidden=\"true\">↗</span></button></li><li><button type=\"button\" class=\"menu-item-btn\" role=\"menuitem\" data-index=\"2\" data-action=\"letter\"><span>留一封信</span><span aria-hidden=\"true\">↗</span></button></li><li><button type=\"button\" class=\"menu-item-btn\" role=\"menuitem\" data-index=\"3\" data-action=\"share\"><span>把回忆带给你</span><span aria-hidden=\"true\">↗</span></button></li></ul>\n          </div>\n        </div>\n\n        <div class=\"action-toast\" id=\"actionToast\" role=\"status\" aria-live=\"polite\"></div>\n      </div>\n    </div>\n\n    <div class=\"speed-control\" role=\"group\" aria-label=\"Animation speed\">\n      <button type=\"button\" class=\"speed-btn active\" id=\"speedNormal\" data-speed=\"1\">1×</button>\n      <button type=\"button\" class=\"speed-btn\" id=\"speedSlow\" data-speed=\"0.3\">0.3× Slow</button>\n    </div>\n  </main>\n\n  ", "css": "*, *::before, *::after {\r\n  box-sizing: border-box;\r\n  margin: 0;\r\n  padding: 0;\r\n  -webkit-tap-highlight-color: transparent;\r\n}\r\n\r\n:root {\r\n  --sheet-bg: #fafafa;\r\n  --surface: #ffffff;\r\n  --text-primary: #1a1a1a;\r\n  --icon-muted: #666666;\r\n  --hover-pill: #f5f5f5;\r\n  --bezel-thickness: clamp(12px, 2.2cqw, 22px);\r\n  --sheet-radius: clamp(26px, 4.2cqw, 44px);\r\n}\r\n\r\nhtml, body {\r\n  width: 100%;\r\n  height: 100%;\r\n  overflow: hidden;\r\n  font-family: -apple-system, BlinkMacSystemFont, \"SF Pro Text\", \"Inter\", \"Helvetica Neue\", Arial, sans-serif;\r\n  background-color: #9e8d76;\r\n  user-select: none;\r\n}\r\n\r\n/* Embedded painterly backdrop from the supplied HTML. */\r\n.stage {\r\n  position: relative;\r\n  width: 100cqw;\r\n  height: 100vh;\r\n  overflow: hidden;\r\n  background-image: none;\r\n  background-size: cover;\r\n  background-position: center;\r\n  background-repeat: no-repeat;\r\n}\r\n\r\n/* Translucent frosted glass bezel framing the white sheet */\r\n.glass-frame {\r\n  position: absolute;\r\n  left: calc(-1 * var(--bezel-thickness));\r\n  bottom: calc(-1 * var(--bezel-thickness));\r\n  top: 17.6%;\r\n  right: 29.5%;\r\n  border-top-right-radius: calc(var(--sheet-radius) + var(--bezel-thickness));\r\n  padding: var(--bezel-thickness) var(--bezel-thickness) 0 0;\r\n  background: linear-gradient(\r\n    145deg,\r\n    rgba(255, 255, 255, 0.34) 0%,\r\n    rgba(246, 240, 232, 0.24) 55%,\r\n    rgba(224, 218, 212, 0.28) 100%\r\n  );\r\n  backdrop-filter: blur(22px) saturate(1.1);\r\n  -webkit-backdrop-filter: blur(22px) saturate(1.1);\r\n  border-top: 1px solid rgba(72, 62, 48, 0.24);\r\n  border-right: 1px solid rgba(72, 62, 48, 0.22);\r\n  box-shadow:\r\n    inset 0 1px 0 rgba(255, 255, 255, 0.42),\r\n    inset -1px 0 0 rgba(255, 255, 255, 0.28),\r\n    0 20px 50px rgba(0, 0, 0, 0.14);\r\n}\r\n\r\n@container (max-width: 720px) {\r\n  .glass-frame {\r\n    top: 12%;\r\n    right: 8%;\r\n  }\r\n}\r\n\r\n/* Inner white sheet */\r\n.sheet {\r\n  position: relative;\r\n  width: 100%;\r\n  height: 100%;\r\n  background: var(--sheet-bg);\r\n  border-top-right-radius: var(--sheet-radius);\r\n  box-shadow:\r\n    inset 0 0 0 1px rgba(255, 255, 255, 0.7),\r\n    0 0 1px rgba(0, 0, 0, 0.08);\r\n}\r\n\r\n/* Anchor container in top-right of the sheet */\r\n.menu-anchor {\r\n  position: absolute;\r\n  top: clamp(22px, 3.6cqw, 44px);\r\n  right: clamp(22px, 3.6cqw, 44px);\r\n  width: 310px;\r\n  height: 320px;\r\n  pointer-events: none;\r\n  perspective: 620px;\r\n  perspective-origin: 50% 45%;\r\n}\r\n\r\n/* SVG layer for the circular button + gooey liquid pull-out neck (p in 0..0.30) */\r\n.genie-svg {\r\n  position: absolute;\r\n  top: -40px;\r\n  left: -40px;\r\n  width: 390px;\r\n  height: 400px;\r\n  overflow: visible;\r\n  pointer-events: none;\r\n  z-index: 2;\r\n}\r\n\r\n/* Interactive trigger button overlaid cleanly on the SVG circle */\r\n.trigger-btn {\r\n  position: absolute;\r\n  top: 0;\r\n  right: 0;\r\n  width: 48px;\r\n  height: 48px;\r\n  border-radius: 50%;\r\n  border: none;\r\n  background: transparent;\r\n  cursor: pointer;\r\n  display: grid;\r\n  place-items: center;\r\n  pointer-events: auto;\r\n  z-index: 6;\r\n  outline: none;\r\n  transition: transform 150ms cubic-bezier(0.22, 1, 0.36, 1);\r\n}\r\n\r\n.trigger-btn:active {\r\n  transform: scale(0.93);\r\n}\r\n\r\n.trigger-btn:focus-visible {\r\n  box-shadow: 0 0 0 2px rgba(26, 26, 26, 0.25);\r\n}\r\n\r\n.icon-layer {\r\n  position: absolute;\r\n  inset: 0;\r\n  display: grid;\r\n  place-items: center;\r\n  will-change: transform, opacity, filter;\r\n}\r\n\r\n/* True 3D-perspective menu card: both surface and text tilt out of Z-space together */\r\n.menu-card {\r\n  position: absolute;\r\n  top: 62px; /* 48px button + 14px gap */\r\n  right: 0;\r\n  width: 248px;\r\n  height: 218px;\r\n  padding: 11px;\r\n  border-radius: 26px;\r\n  background: var(--surface);\r\n  border: 1px solid rgba(0, 0, 0, 0.055);\r\n  z-index: 4;\r\n  pointer-events: none;\r\n  opacity: 0;\r\n  transform-origin: 86% 100%;\r\n  transform-style: preserve-3d;\r\n  backface-visibility: hidden;\r\n  will-change: transform, opacity, box-shadow, border-radius;\r\n  box-shadow:\r\n    0 18px 42px rgba(0, 0, 0, 0.085),\r\n    0 4px 12px rgba(0, 0, 0, 0.04);\r\n}\r\n\r\n.menu-card.interactive {\r\n  pointer-events: auto;\r\n}\r\n\r\n.menu-list {\r\n  position: relative;\r\n  list-style: none;\r\n  display: flex;\r\n  flex-direction: column;\r\n  height: 100%;\r\n  opacity: 0;\r\n  will-change: opacity, filter, transform;\r\n}\r\n\r\n/* Smooth sliding hover highlight pill */\r\n.hover-pill {\r\n  position: absolute;\r\n  top: 0;\r\n  left: 0;\r\n  width: 100%;\r\n  height: 49px;\r\n  border-radius: 14px;\r\n  background: var(--hover-pill);\r\n  opacity: 0;\r\n  pointer-events: none;\r\n  transform: translate3d(0, 0, 0);\r\n  transition:\r\n    transform 210ms cubic-bezier(0.22, 1, 0.36, 1),\r\n    opacity 150ms ease;\r\n  z-index: 0;\r\n}\r\n\r\n.hover-pill.visible {\r\n  opacity: 1;\r\n}\r\n\r\n.menu-item-btn {\r\n  position: relative;\r\n  z-index: 1;\r\n  width: 100%;\r\n  height: 49px;\r\n  padding: 0 14px;\r\n  border: none;\r\n  background: transparent;\r\n  border-radius: 14px;\r\n  display: flex;\r\n  align-items: center;\r\n  gap: 13px;\r\n  cursor: pointer;\r\n  color: var(--text-primary);\r\n  font-family: inherit;\r\n  font-size: 16.5px;\r\n  font-weight: 400;\r\n  letter-spacing: -0.012em;\r\n  text-align: left;\r\n  outline: none;\r\n  transition: transform 120ms ease;\r\n}\r\n\r\n.menu-item-btn:active {\r\n  transform: scale(0.985);\r\n}\r\n\r\n.menu-item-btn:focus-visible {\r\n  background: var(--hover-pill);\r\n}\r\n\r\n.menu-item-icon {\r\n  width: 20px;\r\n  height: 20px;\r\n  color: var(--icon-muted);\r\n  flex-shrink: 0;\r\n  display: grid;\r\n  place-items: center;\r\n}\r\n\r\n/* Subtle action feedback toast at bottom-left of sheet */\r\n.action-toast {\r\n  position: absolute;\r\n  left: 28px;\r\n  bottom: 24px;\r\n  padding: 8px 14px;\r\n  border-radius: 999px;\r\n  background: rgba(255, 255, 255, 0.92);\r\n  border: 1px solid rgba(0, 0, 0, 0.06);\r\n  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.06);\r\n  color: #444;\r\n  font-size: 13px;\r\n  font-weight: 400;\r\n  letter-spacing: -0.01em;\r\n  opacity: 0;\r\n  transform: translateY(8px);\r\n  pointer-events: none;\r\n  transition: opacity 220ms ease, transform 240ms cubic-bezier(0.22, 1, 0.36, 1);\r\n}\r\n\r\n.action-toast.show {\r\n  opacity: 1;\r\n  transform: translateY(0);\r\n}\r\n\r\n/* Discreet speed toggle tucked in the outer bottom-right corner */\r\n.speed-control {\r\n  position: fixed;\r\n  right: 18px;\r\n  bottom: 18px;\r\n  display: inline-flex;\r\n  align-items: center;\r\n  gap: 2px;\r\n  padding: 3px;\r\n  border-radius: 999px;\r\n  background: rgba(28, 24, 20, 0.42);\r\n  backdrop-filter: blur(14px);\r\n  -webkit-backdrop-filter: blur(14px);\r\n  border: 1px solid rgba(255, 255, 255, 0.16);\r\n  z-index: 20;\r\n}\r\n\r\n.speed-btn {\r\n  border: none;\r\n  background: transparent;\r\n  color: rgba(255, 255, 255, 0.78);\r\n  font-family: inherit;\r\n  font-size: 12px;\r\n  font-weight: 500;\r\n  padding: 5px 11px;\r\n  border-radius: 999px;\r\n  cursor: pointer;\r\n  transition: background 160ms ease, color 160ms ease;\r\n}\r\n\r\n.speed-btn.active {\r\n  background: rgba(255, 255, 255, 0.92);\r\n  color: #1a1a1a;\r\n}\r\n\n    .stage { width:100%; height:var(--motion-height,100dvh); }\n    .speed-control { position:absolute; }\n    .menu-item-btn:focus-visible, .speed-btn:focus-visible { outline:2px solid #555; outline-offset:2px; }\n    @media (prefers-reduced-motion:reduce) {\n      *, *::before, *::after { animation-duration:0s!important; transition-duration:0s!important; }\n    }\n  \n.motion-frame {container-type:inline-size;}\nhtml,body{background:transparent!important;pointer-events:none}.stage{width:310px;height:320px;background:none;pointer-events:none}.glass-frame{inset:0;padding:0;border:0;border-radius:0;box-shadow:none;background:none;backdrop-filter:none;pointer-events:none}.sheet{background:none;box-shadow:none;pointer-events:none}.menu-anchor{top:0;right:0}.speed-control,.action-toast{display:none!important}.trigger-btn{pointer-events:auto}.menu-card{background:var(--life-card,#fffaf2);border-color:var(--life-border,#d9ccc2);color:var(--life-text,#554c49)}.menu-item-btn{min-height:49px;color:var(--life-text,#554c49);font:13px 'Microsoft YaHei',sans-serif;display:flex;align-items:center;justify-content:space-between}.hover-pill{background:var(--life-soft,#eee5dc)}:root{--surface:var(--life-card,#fffaf2);--text-primary:var(--life-text,#554c49);--hover-pill:var(--life-soft,#eee5dc)}", "width": 310, "height": 320, "responsive": false},options);
  const menu=createGenieMenu(surface,options);
  surface.on(surface.matchMedia('(prefers-reduced-motion:reduce)'),'change',menu.refresh);
  return {
    ...surface.controller,
    update(next) {surface.controller.update(next);menu.update(next);},
    destroy() {menu.destroy();surface.controller.destroy();},
  };
}
