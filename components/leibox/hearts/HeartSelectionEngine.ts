/** Range ownership, seeded layout and quadratic growth adapted from Selection Flowers. */
type Bud = { x: number; y: number; bend: number; length: number; radius: number; colour: string; progress: number; target: boolean };
export function mountSelectionHearts(article: HTMLElement) {
  const canvas = document.createElement("canvas"), ctx = canvas.getContext("2d")!;
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:fixed;inset:0;width:100vw;height:100dvh;pointer-events:none;z-index:40;";
  document.body.append(canvas);
  const query = matchMedia("(prefers-reduced-motion: reduce)"), buds = new Map<string, Bud>();
  const colours = ["#aa707b", "#c38f96", "#b7808b", "#d6adb0"];
  let dead = false, frame = 0, selectionFrame = 0, last = 0, timer = 0, seed = 17, active = false;
  const randomFor = (value: number) => { let x = value || 1; return () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return (x >>> 0) / 4294967296; }; };
  const clamp = (value: number) => Math.max(0, Math.min(1, value));
  const wake = () => { if (!dead && !frame && buds.size && !document.hidden && !query.matches) { last = 0; frame = requestAnimationFrame(tick); } };
  const release = () => { active = false; buds.forEach(b => b.target = false); wake(); };
  function paint(now: number) {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    const header = article.closest(".album-dialog")?.querySelector(".album-dialog-head")?.getBoundingClientRect();
    ctx.save(); ctx.beginPath(); ctx.rect(0, header?.bottom ?? 0, innerWidth, innerHeight); ctx.clip();
    for (const bud of buds.values()) {
      const growth = bud.progress, s = clamp(growth / .65), endX = bud.x + bud.bend, endY = bud.y - bud.length;
      const point = (t: number) => ({ x: (1-t)**2*bud.x + 2*(1-t)*t*(bud.x+bud.bend*.35) + t*t*endX, y: (1-t)**2*bud.y + 2*(1-t)*t*(bud.y-bud.length*.48) + t*t*endY });
      ctx.globalAlpha = Math.min(1, growth * 2) * .85;
      ctx.beginPath(); ctx.moveTo(bud.x, bud.y);
      for (let i = 1; i <= 18; i++) { const p = point(s*i/18); ctx.lineTo(p.x, p.y); }
      ctx.strokeStyle = "#b7a092"; ctx.lineWidth = .9; ctx.stroke();
      const p = point(s), opened = clamp((growth-.32)/.55), radius = bud.radius * opened;
      if (!radius) continue;
      ctx.save(); ctx.translate(p.x + (active ? Math.sin(now*.004 + bud.x)*.5 : 0), p.y); ctx.rotate(bud.bend*.012); ctx.scale(radius, radius);
      ctx.beginPath(); ctx.moveTo(0, .65); ctx.bezierCurveTo(-1.45,-.2,-.8,-1.35,0,-.6); ctx.bezierCurveTo(.8,-1.35,1.45,-.2,0,.65); ctx.fillStyle = bud.colour; ctx.fill(); ctx.restore();
    }
    ctx.restore(); article.dataset.selectionHearts = String(buds.size);
  }
  function tick(now: number) {
    frame = 0; if (dead || document.hidden) return;
    const dt = Math.min(.04, last ? (now-last)/1000 : 1/60); last = now;
    let moving = false;
    for (const [key, bud] of buds) { bud.progress = clamp(bud.progress + (bud.target ? 3.3 : -2.7)*dt); if (!bud.target && !bud.progress) buds.delete(key); else if (bud.progress < 1 || !bud.target) moving = true; }
    paint(now); if (moving || active) frame = requestAnimationFrame(tick);
  }
  function resize() { const dpr = Math.min(devicePixelRatio || 1, 1.5); canvas.width = Math.round(innerWidth*dpr); canvas.height = Math.round(innerHeight*dpr); ctx.setTransform(dpr,0,0,dpr,0,0); paint(performance.now()); }
  function sync() {
    selectionFrame = 0; if (dead) return;
    if (query.matches) { buds.clear(); paint(0); return; }
    const selection = getSelection(), range = selection?.rangeCount && !selection.isCollapsed ? selection.getRangeAt(0) : null;
    if (!range || !article.contains(range.startContainer) || !article.contains(range.endContainer)) { release(); return; }
    if (!active) { seed = Math.random()*4294967295 >>> 0; buds.forEach(b => b.target = false); active = true; }
    const walker = document.createTreeWalker(article, NodeFilter.SHOW_TEXT), selected: { node: Text; index: number; at: number }[] = [];
    let node: Node | null, index = 0;
    while ((node = walker.nextNode())) { const text = node as Text; if (!text.parentElement?.closest('style,script,[aria-hidden="true"]') && range.intersectsNode(text)) { const from = text === range.startContainer ? range.startOffset : 0, to = text === range.endContainer ? range.endOffset : text.length; for (let at = from; at < to; at++) if (!/\s/.test(text.data[at])) selected.push({ node: text, index, at }); } index++; }
    const stride = Math.max(1, Math.ceil(selected.length/22)), wanted = new Set<string>();
    selected.filter((_,i) => i%stride === 0).forEach(({ node, index, at }) => {
      const random = randomFor(seed ^ Math.imul(index+1,73856093) ^ Math.imul(at+1,19349663));
      if (random() > .72) return;
      const char = document.createRange(); char.setStart(node,at); char.setEnd(node,at+1); const r = char.getBoundingClientRect();
      if (!r.width || r.bottom < 0 || r.top > innerHeight) return;
      const key = `${index}:${at}`; wanted.add(key); const existing = buds.get(key);
      if (existing) { existing.x = r.left+r.width/2; existing.y = r.top+r.height*.6; existing.target = true; return; }
      buds.set(key,{ x:r.left+r.width/2,y:r.top+r.height*.6,bend:(random()-.5)*34,length:16+random()*27,radius:3+random()*4,colour:colours[Math.floor(random()*colours.length)],progress:0,target:true });
    });
    buds.forEach((bud,key) => { if (!wanted.has(key)) bud.target = false; });
    clearTimeout(timer); timer = window.setTimeout(release,1500); wake();
  }
  const selectionChanged = () => { if (!selectionFrame) selectionFrame = requestAnimationFrame(sync); };
  const finish = () => { clearTimeout(timer); timer = window.setTimeout(release,1100); };
  const hide = () => { if (document.hidden) { buds.clear(); active = false; cancelAnimationFrame(frame); frame = 0; paint(0); } };
  document.addEventListener("selectionchange", selectionChanged); window.addEventListener("pointerup", finish); window.addEventListener("pointercancel", release); window.addEventListener("blur", release); window.addEventListener("resize",resize); window.addEventListener("scroll",selectionChanged,true); document.addEventListener("visibilitychange",hide); query.addEventListener("change",selectionChanged);
  resize();
  return () => { dead = true; clearTimeout(timer); cancelAnimationFrame(frame); cancelAnimationFrame(selectionFrame); document.removeEventListener("selectionchange",selectionChanged); window.removeEventListener("pointerup",finish); window.removeEventListener("pointercancel",release); window.removeEventListener("blur",release); window.removeEventListener("resize",resize); window.removeEventListener("scroll",selectionChanged,true); document.removeEventListener("visibilitychange",hide); query.removeEventListener("change",selectionChanged); canvas.remove(); };
}
