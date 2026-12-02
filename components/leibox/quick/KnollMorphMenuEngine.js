import { createSurface } from "../pixel/motion-runtime";

function mountMenu({ document, on, reduced, requestFrame, cancelFrame, setTimeout, clearTimeout, ResizeObserver }, initial) {
  const ITEMS = initial.items;

  const byId = id => document.getElementById(id);
  const shell = byId("morphShell");
  const anchor = shell.parentElement;
  const stage = anchor.parentElement;
  const navSurface = byId("navSurface");
  const toggle = byId("menuToggle");
  const label = byId("toggleLabel");
  const iconWrap = byId("toggleIconWrap");
  const icon = byId("toggleIcon");
  const body = byId("navBody");
  const list = byId("navList");
  const panel = byId("previewPanel");
  const cards = byId("previewCards");
  const toast = byId("navToast");
  const view = document.defaultView;
  const buttons = [...list.querySelectorAll("button")];

  const spring = (value, stiffness, damping) => ({ value, target: value, velocity: 0, stiffness, damping });
  const navWidth = spring(50, 320, 36);
  const navHeight = spring(50, 320, 36);
  const panelProgress = spring(0, 320, 36);
  const labelProgress = spring(0, 340, 36);
  const bodyProgress = spring(0, 280, 32);
  const iconX = spring(0, 320, 36);
  const iconAngle = spring(0, 300, 32);
  const springs = [navWidth, navHeight, panelProgress, labelProgress, bodyProgress, iconX, iconAngle];
  const cardData = new Map();
  for (const item of ITEMS) {
    const card = document.createElement("div");
    card.className = "preview-card";
    card.dataset.key = item.key;

    const image = document.createElement("img");
    image.src = item.image;
    image.alt = "";
    image.draggable = false;

    const caption = document.createElement("div");
    caption.className = "card-caption";
    const kicker = document.createElement("div");
    kicker.className = "card-kicker";
    kicker.textContent = item.label;
    const description = document.createElement("div");
    description.className = "card-desc";
    for (const [index, word] of item.desc.split(" ").entries()) {
      const span = document.createElement("span");
      span.className = "word";
      span.textContent = word;
      span.style.transitionDelay = (115 + index * 62) + "ms";
      description.appendChild(span);
    }
    caption.append(kicker, description);
    card.append(image, caption);
    cards.appendChild(card);
    const position = spring(102, 260, 32);
    springs.push(position);
    cardData.set(item.key, { card, image, position });
  }

  let layout;
  let state = "collapsed";
  let overToggle = false;
  let pointerItem = null;
  let touchItem = null;
  let activeItem = null;
  let layer = 0;
  let stageTimer;
  let toastTimer;
  let frame = null;
  let lastTime = 0;

  function render() {
    const { brand, previewWidth, previewHeight, stacked } = layout;
    const w = Math.max(50, navWidth.value);
    const h = Math.max(50, navHeight.value);
    const p = Math.max(0, Math.min(1, panelProgress.value));
    const sideWidth = previewWidth * p;
    const gap = 9 * Math.min(1, sideWidth / 24);
    shell.style.width = (brand + w + 20 + (stacked ? 0 : sideWidth + gap)) + "px";
    shell.style.height = (h + 20 + (stacked ? (previewHeight + 9) * p : 0)) + "px";
    const desiredHeight = layout.height + 20 + (stacked ? previewHeight + 9 : 0);
    const availableHeight = parseFloat(view.getComputedStyle(shell).maxHeight);
    shell.style.overflow = state !== "collapsed" && desiredHeight > availableHeight ? "hidden auto" : "hidden";
    navSurface.style.width = w + "px";
    navSurface.style.height = h + "px";
    panel.style.width = (stacked ? previewWidth : sideWidth) + "px";
    panel.style.top = stacked ? (h + 18) + "px" : "";
    panel.style.marginLeft = stacked ? "0px" : gap + "px";
    panel.style.opacity = Math.min(1, p * 1.6);
    panel.style.setProperty("--preview-content-width", previewWidth + "px");

    label.style.opacity = labelProgress.value;
    label.style.transform = `translate3d(${-8 * (1 - labelProgress.value)}px, -50%, 0)`;
    iconWrap.style.transform = `translate3d(${iconX.value}px, 0, 0)`;
    icon.style.transform = `rotate(${iconAngle.value}deg)`;
    body.style.opacity = bodyProgress.value;
    body.style.transform = `translate3d(0, ${10 * (1 - bodyProgress.value)}px, 0)`;

    for (const [key, { card, image, position }] of cardData) {
      if (activeItem && activeItem !== key && position.target === 0 && cardData.get(activeItem).position.value < 0.6) {
        position.value = position.target = 102;
        position.velocity = 0;
      }
      card.style.transform = `translate3d(0, ${position.value}%, 0)`;
      image.style.transform = `scale(${1 + 0.055 * Math.max(0, Math.min(1, position.value / 102))})`;
    }
  }

  function animate(immediate = false) {
    if (immediate || reduced()) {
      if (frame !== null) cancelFrame(frame);
      frame = null;
      for (const item of springs) {
        item.value = item.target;
        item.velocity = 0;
      }
      render();
    } else if (frame === null) {
      lastTime = view.performance.now();
      frame = requestFrame(tick);
    }
  }

  function tick(now) {
    frame = null;
    if (reduced()) {
      animate(true);
      return;
    }
    const elapsed = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    const steps = Math.ceil(elapsed / 0.008);
    const dt = elapsed / steps;
    lastTime = now;
    let moving = false;
    for (const item of springs) {
      for (let index = 0; index < steps; index++) {
        const force = item.stiffness * (item.target - item.value) - item.damping * item.velocity;
        item.velocity += force * dt;
        item.value += item.velocity * dt;
      }
      if (Math.abs(item.target - item.value) < 0.04 && Math.abs(item.velocity) < 0.08) {
        item.value = item.target;
        item.velocity = 0;
      } else {
        moving = true;
      }
    }
    render();
    if (moving) frame = requestFrame(tick);
  }

  function applyTargets(immediate) {
    const expanded = state !== "collapsed";
    const hint = !expanded && (stage.clientWidth >= 430 || overToggle || toggle.matches(":focus-visible"));
    shell.dataset.state = state;
    shell.classList.toggle("is-expanded-ui", expanded);
    navSurface.classList.toggle("is-hover-bg", hint);
    navWidth.target = expanded ? layout.width : hint ? 143 : 50;
    navHeight.target = expanded ? layout.height : 50;
    panelProgress.target = Number(state === "open");
    labelProgress.target = Number(expanded || hint);
    bodyProgress.target = Number(expanded);
    iconX.target = expanded ? layout.width - 50 : hint ? 93 : 0;
    iconAngle.target = expanded ? 45 : 0;
    animate(immediate);
  }

  function measure() {
    const style = view.getComputedStyle(anchor);
    const brand = Number(style.getPropertyValue("--brand-width"));
    const height = Number(style.getPropertyValue("--menu-height"));
    const previewHeight = Number(style.getPropertyValue("--preview-height"));
    const stacked = height !== previewHeight;
    const available = Math.max(50, stage.clientWidth - 20);
    const width = Math.max(50, Math.min(271, available - brand));
    const previewWidth = stacked ? brand + width : Math.min(291, available - brand - width - 9);
    if (layout?.width === width && layout.height === height && layout.previewWidth === previewWidth) return;
    layout = { brand, width, height, previewWidth, previewHeight, stacked };
    applyTargets(true);
  }

  function preview(key) {
    if (state !== "open" || activeItem === key) return;
    activeItem = key;
    list.classList.toggle("has-hover", Boolean(key));
    for (const button of buttons) button.classList.toggle("is-hovered", button.dataset.key === key);
    for (const [id, { card, position }] of cardData) {
      const active = id === key;
      card.classList.toggle("is-text-on", active);
      if (active) {
        card.style.zIndex = String(++layer);
        position.target = 0;
      } else if (!key) {
        position.target = 102;
      }
    }
    animate();
  }

  function focusedItem() {
    const focused = document.activeElement;
    return focused?.matches(".nav-item-btn:focus-visible") ? focused.dataset.key : null;
  }

  function openMenu() {
    clearTimeout(stageTimer);
    state = "opening-v";
    initial.onOpenChange?.(true);
    toggle.setAttribute("aria-expanded", "true");
    body.setAttribute("aria-hidden", "false");
    body.inert = false;
    body.classList.add("is-interactive");
    applyTargets();
    const showPanel = () => {
      state = "open";
      applyTargets();
      preview(touchItem ?? pointerItem ?? focusedItem() ?? ITEMS[0].key);
    };
    if (reduced()) showPanel();
    else stageTimer = setTimeout(showPanel, 240);
  }

  function closeMenu() {
    if (state === "collapsed" || state === "closing-h") return;
    clearTimeout(stageTimer);
    initial.onOpenChange?.(false);
    if (body.contains(document.activeElement)) toggle.focus();
    toggle.setAttribute("aria-expanded", "false");
    body.setAttribute("aria-hidden", "true");
    body.inert = true;
    body.classList.remove("is-interactive");
    preview(null);
    pointerItem = touchItem = null;
    const finish = () => {
      state = "collapsed";
      applyTargets();
    };
    if (state === "open" && !reduced()) {
      state = "closing-h";
      applyTargets();
      stageTimer = setTimeout(finish, 180);
    } else {
      finish();
    }
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2200);
  }

  on(navSurface, "pointerenter", event => {
    if (event.pointerType === "touch") return;
    overToggle = true;
    if (state === "collapsed") applyTargets();
  });
  on(navSurface, "pointerleave", () => {
    overToggle = false;
    if (state === "collapsed") applyTargets();
  });
  for (const type of ["focus", "blur"]) on(toggle, type, () => {
    if (state === "collapsed") applyTargets();
  });
  on(toggle, "click", () => {
    if (state === "collapsed" || state === "closing-h") openMenu();
    else closeMenu();
  });

  on(toggle, "keydown", event => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    if (body.inert) openMenu();
    buttons[event.key === "ArrowDown" ? 0 : buttons.length - 1].focus();
  });
  on(list, "keydown", event => {
    const at = buttons.indexOf(document.activeElement);
    if (at < 0) return;
    const destinations = {
      ArrowDown: (at + 1) % buttons.length,
      ArrowUp: (at + buttons.length - 1) % buttons.length,
      Home: 0, End: buttons.length - 1,
    };
    if (!(event.key in destinations)) return;
    event.preventDefault();
    buttons[destinations[event.key]].focus();
  });
  on(shell, "focusout", event => {
    if (event.relatedTarget && !shell.contains(event.relatedTarget)) closeMenu();
  });
  for (const [index, button] of buttons.entries()) {
    const { key, label, desc } = ITEMS[index];
    button.setAttribute("aria-description", desc);
    on(button, "pointerenter", event => {
      if (event.pointerType === "touch") return;
      pointerItem = key;
      preview(key);
    });
    on(button, "focus", () => {
      if (button.matches(":focus-visible")) preview(key);
    });
    on(button, "click", event => {
      closeMenu();
      initial.onAction?.(key);
    });
  }
  on(list, "pointerleave", event => {
    if (event.pointerType === "touch") return;
    pointerItem = null;
    preview(focusedItem());
  });
  on(list, "focusout", event => {
    if (!list.contains(event.relatedTarget)) preview(touchItem ?? pointerItem);
  });

  for (const button of shell.querySelectorAll(".legal-btn")) {
    on(button, "click", () => {
      closeMenu();
      showToast(button.dataset.legal);
    });
  }
  on(byId("brandBtn"), "click", () => {
    closeMenu();
    initial.onAction?.("scenes");
  });
  on(document, "click", event => {
    if (!event.composedPath().includes(shell)) closeMenu();
  });
  on(document, "keydown", event => {
    if (event.key === "Escape" && event.composedPath().includes(shell) && !body.inert) {
      closeMenu();
      toggle.focus();
    }
  });

  measure();
  new ResizeObserver(measure).observe(stage);
  return { refresh: () => { if (reduced()) animate(true); } };
}
  
export function mountKnollMorphMenu(target, options = {}) {
  const surface = createSurface(target,{"markup": "<div class=\"stage\"><nav class=\"menu-anchor\" aria-label=\"快速翻阅\"><div class=\"morph-shell\" id=\"morphShell\" data-state=\"collapsed\"><div class=\"brand-col\"><button id=\"brandBtn\" type=\"button\" tabindex=\"-1\" aria-hidden=\"true\">unfold</button></div><div class=\"nav-surface\" id=\"navSurface\"><button type=\"button\" class=\"menu-toggle\" id=\"menuToggle\" aria-expanded=\"false\" aria-controls=\"navBody\" aria-label=\"快速翻阅\"><span class=\"toggle-label\" id=\"toggleLabel\">快速翻阅</span><span class=\"toggle-icon-wrap\" id=\"toggleIconWrap\" aria-hidden=\"true\"><span class=\"toggle-icon\" id=\"toggleIcon\"></span></span></button><div class=\"nav-body\" id=\"navBody\" aria-hidden=\"true\" inert><ul class=\"nav-list\" id=\"navList\"><li><button type=\"button\" class=\"nav-item-btn\" data-key=\"scenes\">生活场景<span aria-hidden=\"true\">↗</span></button></li><li><button type=\"button\" class=\"nav-item-btn\" data-key=\"photos\">照片抽屉<span aria-hidden=\"true\">↗</span></button></li><li><button type=\"button\" class=\"nav-item-btn\" data-key=\"letters\">手写信<span aria-hidden=\"true\">↗</span></button></li><li><button type=\"button\" class=\"nav-item-btn\" data-key=\"backup\">回忆备份<span aria-hidden=\"true\">↗</span></button></li><li><button type=\"button\" class=\"nav-item-btn\" data-key=\"settings\">名字与纪念日<span aria-hidden=\"true\">↗</span></button></li><li><button type=\"button\" class=\"nav-item-btn\" data-key=\"contact\">联系与投稿<span aria-hidden=\"true\">↗</span></button></li></ul><div class=\"legal-links\"></div></div></div><div class=\"preview-panel\" id=\"previewPanel\" aria-hidden=\"true\"><div class=\"preview-default\"><div class=\"preview-watermark\">little<br>moments</div><div class=\"preview-copyright\">把生活、照片与信<br>慢慢翻给你看。</div></div><div class=\"preview-cards\" id=\"previewCards\"></div></div></div></nav><div class=\"nav-toast\" id=\"navToast\" hidden></div></div>", "css": "\n    :root {\n      --bg-sky: #707574;\n      --shell-bg: #1b1d1d;\n      --shell-border: rgba(255, 255, 255, 0.14);\n      --panel-bg: #303030;\n      --panel-bg-hover: #3d3d3d;\n      --preview-bg: #101010;\n      --text-primary: #f5f5f5;\n      --text-muted: #9a9a9a;\n      --text-dim: #9a9a9a;\n      --watermark: rgba(255, 255, 255, 0.24);\n      --copyright: #a0a0a0;\n      --outer-radius: 18px;\n      --inner-radius: 11px;\n      --shell-pad: 9px;\n      --ease-text: cubic-bezier(0.22, 1, 0.36, 1);\n    }\n\n    *, *::before, *::after {\n      box-sizing: border-box;\n      margin: 0;\n      padding: 0;\n    }\n\n    html, body {\n      width: 100%;\n      height: 100%;\n      background-color: var(--bg-sky);\n      font-family: Inter, system-ui, sans-serif;\n      -webkit-font-smoothing: antialiased;\n      -moz-osx-font-smoothing: grayscale;\n      user-select: none;\n    }\n\n    .stage {\n      position: relative;\n      width: 100%;\n      height: 100vh;\n      min-height: 530px;\n      container-type: inline-size;\n      background:\n        radial-gradient(120% 90% at 50% 0%, #767b7a 0%, #707574 58%, #696e6d 100%);\n    }\n\n    .menu-anchor {\n      position: absolute;\n      top: 23px;\n      left: clamp(12px, 4cqi, 42px);\n      z-index: 50;\n      --brand-width: 118;\n      --menu-height: 436;\n      --preview-height: 436;\n    }\n\n    .morph-shell {\n      position: relative;\n      display: flex;\n      align-items: stretch;\n      width: 188px;\n      height: 70px;\n      padding: var(--shell-pad);\n      border-radius: var(--outer-radius);\n      background-color: var(--shell-bg);\n      border: 1px solid var(--shell-border);\n      box-shadow: 0 4px 14px rgba(0, 0, 0, 0.14);\n      overflow: hidden;\n      will-change: width, height;\n    }\n\n    .brand-col {\n      flex: 0 0 calc(var(--brand-width) * 1px);\n      display: flex;\n      align-items: flex-start;\n      padding: 13px 0 0 11px;\n    }\n\n    .brand-link {\n      display: inline-flex;\n      align-items: baseline;\n      color: var(--text-primary);\n      text-decoration: none;\n      font-size: 20px;\n      font-weight: 400;\n      letter-spacing: -0.025em;\n      line-height: 1.2;\n      cursor: pointer;\n      background: none;\n      border: none;\n      padding: 0;\n      font-family: inherit;\n    }\n\n    .nav-surface {\n      position: relative;\n      flex: 0 0 auto;\n      width: 50px;\n      height: 50px;\n      border-radius: var(--inner-radius);\n      background-color: var(--panel-bg);\n      overflow: hidden;\n      display: flex;\n      flex-direction: column;\n      transition: background-color 240ms ease;\n      will-change: width, height;\n    }\n\n    .nav-surface.is-hover-bg {\n      background-color: var(--panel-bg-hover);\n    }\n\n    .menu-toggle {\n      position: relative;\n      flex: 0 0 50px;\n      width: 100%;\n      height: 50px;\n      display: flex;\n      align-items: center;\n      background: transparent;\n      border: none;\n      color: var(--text-primary);\n      font-family: inherit;\n      cursor: pointer;\n      outline: none;\n    }\n\n    .menu-toggle:focus-visible {\n      box-shadow: inset 0 0 0 1.5px rgba(255, 255, 255, 0.5);\n      border-radius: var(--inner-radius);\n    }\n\n    .toggle-label {\n      position: absolute;\n      left: 22px;\n      top: 50%;\n      font-size: 19px;\n      font-weight: 400;\n      letter-spacing: -0.02em;\n      color: var(--text-primary);\n      opacity: 0;\n      transform: translate3d(-8px, -50%, 0);\n      pointer-events: none;\n      white-space: nowrap;\n      will-change: transform, opacity;\n      transition: color 220ms ease;\n    }\n\n    .morph-shell.is-expanded-ui .toggle-label {\n      color: var(--text-muted);\n      font-size: 18px;\n    }\n\n    .toggle-icon-wrap {\n      position: absolute;\n      left: 0;\n      top: 0;\n      width: 50px;\n      height: 50px;\n      display: flex;\n      align-items: center;\n      justify-content: center;\n      will-change: transform;\n      pointer-events: none;\n    }\n\n    .toggle-icon {\n      position: relative;\n      width: 14px;\n      height: 14px;\n      display: block;\n      color: var(--text-primary);\n      will-change: transform;\n      transition: color 220ms ease;\n    }\n\n    .morph-shell.is-expanded-ui .toggle-icon {\n      color: var(--text-muted);\n    }\n\n    .morph-shell.is-expanded-ui .menu-toggle:hover .toggle-label,\n    .morph-shell.is-expanded-ui .menu-toggle:hover .toggle-icon {\n      color: var(--text-primary);\n    }\n\n    .nav-body {\n      flex: 1 1 auto;\n      display: flex;\n      flex-direction: column;\n      justify-content: space-between;\n      padding: 6px 22px 22px 22px;\n      opacity: 0;\n      transform: translate3d(0, 10px, 0);\n      pointer-events: none;\n      will-change: transform, opacity;\n    }\n\n    .nav-body.is-interactive {\n      pointer-events: auto;\n    }\n\n    .nav-list {\n      list-style: none;\n      display: flex;\n      flex-direction: column;\n      gap: 2px;\n    }\n\n    .nav-item-btn {\n      display: block;\n      width: 100%;\n      text-align: left;\n      background: none;\n      border: none;\n      padding: 4px 0;\n      font-family: inherit;\n      font-size: 22px;\n      font-weight: 400;\n      line-height: 1.42;\n      letter-spacing: -0.02em;\n      color: var(--text-primary);\n      cursor: pointer;\n      transition: color 240ms var(--ease-text);\n    }\n\n    .nav-list.has-hover .nav-item-btn {\n      color: var(--text-dim);\n    }\n\n    .nav-list.has-hover .nav-item-btn.is-hovered {\n      color: #ffffff;\n    }\n\n    .nav-item-btn:focus-visible {\n      outline: 1.5px solid rgba(255, 255, 255, 0.5);\n      outline-offset: 2px;\n      border-radius: 4px;\n    }\n\n    .legal-links {\n      display: flex;\n      flex-direction: column;\n      gap: 4px;\n      padding-top: 16px;\n    }\n\n    .legal-btn {\n      display: inline-block;\n      width: fit-content;\n      background: none;\n      border: none;\n      padding: 1px 0;\n      font-family: inherit;\n      font-size: 13.5px;\n      font-weight: 400;\n      line-height: 1.45;\n      letter-spacing: -0.01em;\n      color: var(--text-muted);\n      cursor: pointer;\n      transition: color 180ms ease;\n    }\n\n    .legal-btn:hover,\n    .legal-btn:focus-visible {\n      color: var(--text-primary);\n    }\n\n    .preview-panel {\n      position: relative;\n      flex: 0 0 auto;\n      width: 0;\n      height: calc(var(--preview-height) * 1px);\n      margin-left: 0;\n      border-radius: var(--inner-radius);\n      background-color: var(--preview-bg);\n      overflow: hidden;\n      opacity: 0;\n      will-change: width, margin-left, opacity;\n    }\n\n    .preview-default {\n      position: absolute;\n      inset: 0;\n      width: var(--preview-content-width, 291px);\n      height: calc(var(--preview-height) * 1px);\n      display: flex;\n      flex-direction: column;\n      justify-content: space-between;\n      padding: 12px 18px 18px 18px;\n      background-color: var(--preview-bg);\n      z-index: 1;\n    }\n\n    .preview-watermark {\n      font-size: 46px;\n      font-weight: 400;\n      letter-spacing: -0.035em;\n      line-height: 1.05;\n      color: var(--watermark);\n      white-space: nowrap;\n    }\n\n    .preview-copyright {\n      font-size: 13.5px;\n      font-weight: 400;\n      line-height: 1.42;\n      letter-spacing: -0.01em;\n      color: var(--copyright);\n      white-space: nowrap;\n    }\n\n    .preview-cards {\n      position: absolute;\n      inset: 0;\n      width: var(--preview-content-width, 291px);\n      height: calc(var(--preview-height) * 1px);\n      z-index: 2;\n      pointer-events: none;\n    }\n\n    .preview-card {\n      position: absolute;\n      inset: 0;\n      width: 100%;\n      height: 100%;\n      border-radius: var(--inner-radius);\n      overflow: hidden;\n      transform: translate3d(0, 102%, 0);\n      will-change: transform;\n      background-color: #161616;\n    }\n\n    .preview-card img {\n      position: absolute;\n      inset: 0;\n      width: 100%;\n      height: 100%;\n      object-fit: cover;\n      object-position: center;\n      display: block;\n      transform: scale(1.06);\n      will-change: transform;\n    }\n\n    .preview-card::after {\n      content: \"\";\n      position: absolute;\n      inset: 0;\n      background: linear-gradient(\n        to top,\n        rgba(8, 9, 10, 0.86) 0%,\n        rgba(8, 9, 10, 0.48) 32%,\n        rgba(8, 9, 10, 0.08) 58%,\n        rgba(8, 9, 10, 0) 100%\n      );\n      pointer-events: none;\n    }\n\n    .card-caption {\n      position: absolute;\n      left: 16px;\n      right: 16px;\n      bottom: 16px;\n      z-index: 3;\n      display: flex;\n      flex-direction: column;\n      gap: 3px;\n    }\n\n    .card-kicker {\n      font-size: 14.5px;\n      font-weight: 400;\n      line-height: 1.3;\n      letter-spacing: -0.01em;\n      color: rgba(255, 255, 255, 0.56);\n      opacity: 0;\n      transform: translate3d(0, 6px, 0);\n      filter: blur(2.5px);\n      transition:\n        opacity 340ms var(--ease-text),\n        transform 400ms var(--ease-text),\n        filter 340ms ease;\n    }\n\n    .preview-card.is-text-on .card-kicker {\n      opacity: 1;\n      transform: translate3d(0, 0, 0);\n      filter: blur(0);\n      transition-delay: 80ms;\n    }\n\n    .card-desc {\n      font-size: 17px;\n      font-weight: 400;\n      line-height: 1.32;\n      letter-spacing: -0.02em;\n      color: #f7f7f7;\n    }\n\n    .card-desc .word {\n      display: inline-block;\n      opacity: 0;\n      transform: translate3d(0, 7px, 0);\n      filter: blur(3px);\n      transition:\n        opacity 340ms var(--ease-text),\n        transform 420ms var(--ease-text),\n        filter 340ms ease;\n      margin-right: 0.26em;\n    }\n\n    .preview-card.is-text-on .card-desc .word {\n      opacity: 1;\n      transform: translate3d(0, 0, 0);\n      filter: blur(0);\n    }\n\n    .nav-toast {\n      position: absolute;\n      left: clamp(12px, 4cqi, 42px);\n      bottom: 14px;\n      max-width: calc(100% - 24px);\n      z-index: 60;\n      padding: 10px 16px;\n      border-radius: 12px;\n      background: rgba(27, 29, 29, 0.92);\n      border: 1px solid rgba(255, 255, 255, 0.14);\n      color: var(--text-primary);\n      font-size: 13.5px;\n      letter-spacing: -0.01em;\n      backdrop-filter: blur(8px);\n      opacity: 0;\n      transform: translate3d(0, 10px, 0);\n      pointer-events: none;\n      transition: opacity 240ms ease, transform 300ms var(--ease-text);\n    }\n\n    .nav-toast.is-visible {\n      opacity: 1;\n      transform: translate3d(0, 0, 0);\n    }\n\n\n    .toggle-icon::before, .toggle-icon::after {\n      content: \"\";\n      position: absolute;\n      top: 50%;\n      left: 50%;\n      width: 12px;\n      height: 1.5px;\n      border-radius: 1px;\n      background: currentColor;\n      transform: translate(-50%, -50%);\n    }\n\n    .toggle-icon::after {\n      transform: translate(-50%, -50%) rotate(90deg);\n    }\n\n    .brand-link:focus-visible, .legal-btn:focus-visible {\n      outline: 2px solid #bdbdbd;\n      outline-offset: 3px;\n      border-radius: 3px;\n    }\n\n    @container (max-width: 670px) {\n      .menu-anchor {\n        top: 14px;\n        --brand-width: 82;\n        --menu-height: 330;\n        --preview-height: 140;\n      }\n\n      .brand-col { padding-left: 4px; }\n      .nav-body { padding: 3px 12px 0; }\n      .nav-list { gap: 0; }\n      .nav-item-btn { min-height: 36px; padding: 0; font-size: 17px; }\n      .legal-links { gap: 0; padding-top: 8px; }\n      .legal-btn { min-height: 26px; }\n      .preview-panel { position: absolute; left: 9px; margin-left: 0; }\n      .preview-watermark { font-size: 34px; }\n      .preview-copyright { font-size: 12px; }\n      .card-caption { left: 12px; right: 12px; bottom: 12px; }\n      .card-desc { font-size: 15px; }\n    }\n\n    @media (prefers-reduced-motion: reduce) {\n      *, *::before, *::after { transition-duration: 0s !important; transition-delay: 0s !important; }\n    }\n\n    :host([data-reduced-motion=true]) .card-desc .word { transition-delay: 0s !important; }\n  \nhtml,body{background:transparent;pointer-events:none}.stage{height:560px;min-height:0;background:none;pointer-events:none}.menu-anchor{left:auto;right:0;top:0;--brand-width:0;--menu-height:356;--preview-height:356}.brand-col{display:none}.morph-shell{padding:9px;border-color:var(--life-border,#d9ccc2);background:var(--life-glass,#fffaf2e8);backdrop-filter:blur(20px);pointer-events:auto;max-height:calc(100dvh - 110px)}.nav-surface{background:var(--life-soft,#eee5dc)}.nav-surface.is-hover-bg{background:var(--life-card,#fffaf2)}.nav-item-btn{font:14px 'Microsoft YaHei',sans-serif;min-height:44px;display:flex;align-items:center;justify-content:space-between;color:var(--life-text,#554c49)}.toggle-label,.toggle-icon,.morph-shell.is-expanded-ui .toggle-label,.morph-shell.is-expanded-ui .toggle-icon{color:var(--life-muted,#80706a);font-size:14px}.nav-body{padding:5px 16px 14px}.legal-links{display:none}.preview-card{background:#b69387}.preview-default{background:var(--life-soft,#eee5dc)}.preview-watermark{font:50px Caveat,cursive;color:var(--life-rose,#98666c)}.preview-copyright{color:var(--life-muted,#80706a)}.nav-list{gap:0}.card-desc{font:13px/1.8 'Microsoft YaHei',sans-serif}@container(max-width:580px){.menu-anchor{--brand-width:0;--menu-height:356;--preview-height:140;top:0}.nav-item-btn{min-height:44px;font-size:13px}.nav-body{padding:3px 14px 12px}.morph-shell{overflow:auto}}\n.nav-list.has-hover .nav-item-btn{color:var(--life-muted,#80706a)}.nav-list.has-hover .nav-item-btn.is-hovered{color:var(--life-rose,#98666c)}.menu-toggle:focus-visible,.nav-item-btn:focus-visible{outline:2px solid var(--life-rose,#98666c);outline-offset:-3px}.menu-anchor{left:auto!important}.preview-panel{position:relative;left:auto}.nav-item-btn:active{background:var(--life-card,#fffaf2);border-radius:8px}@container(max-width:580px){.preview-panel{position:absolute;left:9px}}\n.morph-shell{max-height:var(--quick-available-height,600px);overflow:hidden}@container(max-width:580px){.morph-shell{overflow:hidden}.morph-shell.is-expanded-ui{overflow:auto;scrollbar-width:thin}}\n.morph-shell.is-expanded-ui .menu-toggle:hover .toggle-label,.morph-shell.is-expanded-ui .menu-toggle:hover .toggle-icon{color:var(--life-text,#554c49)}", "width": 650, "height": 560, "responsive": true}, options);
  const menu = mountMenu({
    document: surface.document,
    on: surface.on,
    reduced: surface.reduced,
    requestFrame: surface.requestAnimationFrame,
    cancelFrame: surface.cancelAnimationFrame,
    setTimeout: surface.setTimeout,
    clearTimeout: surface.clearTimeout,
    ResizeObserver: surface.ResizeObserver,
  }, options);
  surface.on(surface.matchMedia("(prefers-reduced-motion: reduce)"),"change", menu.refresh);
  return {
    ...surface.controller,
    update(options) {
      surface.controller.update(options);
      menu.refresh();
    },
  };
}
