// src/lib/motion-core/ink-spread-carousel.mjs
import { createSurface } from "../pixel/motion-runtime";

// src/lib/motion-core/ink-spread-shaders.mjs
var INK_VERTEX = `attribute vec2 a_position;
varying vec2 v_uv;
void main(){v_uv=a_position*.5+.5;gl_Position=vec4(a_position,0.,1.);}`;
var INK_FRAGMENT = `precision highp float;
varying vec2 v_uv;
uniform sampler2D u_from,u_to;
uniform vec4 u_fromRect,u_toRect;
uniform vec2 u_origin;
uniform float u_progress,u_aspect,u_roughness,u_seed;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float field(vec2 p){float n=0.,a=.55;for(int i=0;i<5;i++){n+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.7;a*=.47;}return n;}
vec2 atlas(vec2 uv,vec4 r){return r.xy+clamp(uv,.001,.999)*r.zw;}
void main(){
 vec2 uv=vec2(v_uv.x,1.-v_uv.y),aspect=vec2(u_aspect,1.);
 if(u_progress<=0.){gl_FragColor=texture2D(u_from,atlas(uv,u_fromRect));return;}
 if(u_progress>=1.){gl_FragColor=texture2D(u_to,atlas(uv,u_toRect));return;}
 vec2 delta=(uv-u_origin)*aspect;
 float distanceFromPress=length(delta);
 vec2 farthest=max(u_origin,1.-u_origin)*aspect;
 float reach=length(farthest);
 float growth=mix(-.12,reach+.22,u_progress);
 float wobble=(field(uv*vec2(5.2,6.8)+vec2(u_seed,u_seed*.71)+u_progress*.75)-.5)*(.10+u_roughness*.27)*sin(u_progress*3.14159265);
 float edge=distanceFromPress+wobble-growth;
 float reveal=1.-smoothstep(-.008,.005,edge);
 float lens=exp(-edge*edge/.0012)*.045*(1.-u_progress);
 vec2 direction=delta/max(distanceFromPress,.001)/aspect;
 vec4 before=texture2D(u_from,atlas(uv-direction*lens,u_fromRect));
 vec4 after=texture2D(u_to,atlas(uv+direction*lens*.45,u_toRect));
 gl_FragColor=mix(before,after,reveal);
}`;

// src/lib/motion-core/ink-spread-carousel.mjs
function createInkSpreadCarousel(target, initial, CSS2, MARKUP2, ATLAS2, SLIDES2) {
  const aspect = initial.aspect || 1040 / 840;
  const stageHeight = Math.round(520 / aspect) + 16;
  const localCss = CSS2 + `.ib-scene{height:${stageHeight + 64}px}.ib-stage{height:${stageHeight}px}`;
  const scope = createSurface(target, { css: localCss, markup: MARKUP2, width: 560, height: stageHeight + 64 }, initial);
  const { root, on } = scope, scene = root.querySelector(".ib-scene"), card = root.querySelector(".ib-card");
  const canvas = root.querySelector(".ib-canvas"), photo = root.querySelector(".ib-photo"), fallback = root.querySelector(".ib-fallback");
  const previous = root.querySelector(".ib-nav--prev"), next = root.querySelector(".ib-nav--next");
  const halos = [...root.querySelectorAll(".ib-halo")], status = root.querySelector(".ib-status"), error = root.querySelector(".ib-error");
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const defaults = SLIDES2.map((slide) => ({ ...slide, src: ATLAS2 }));
  let options = { ...initial }, slides = [], index = 0, destination = 0, from = null, to = null, origin = [0.5, 0.5];
  let progress = 1, elapsed = 0, last = 0, frame = 0, seed = 1, notify = false, dead = false, visible = true, loadVersion = 0;
  let gl = null, context = null, program = null, buffer = null, snapshotTexture = null, snapshotCanvas = null, uniforms = {};
  const textures = /* @__PURE__ */ new Map(), shaders = [], images = /* @__PURE__ */ new Map();
  let mode = "image", lost = false, ready = false;
  try {
    gl = canvas.getContext("webgl", { alpha: false, antialias: false, preserveDrawingBuffer: true });
  } catch {
  }
  if (!gl) context = canvas.getContext("2d", { alpha: false });
  function compile(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      throw new Error("Ink spread shader compilation failed");
    }
    shaders.push(shader);
    return shader;
  }
  function setupGL() {
    program = gl.createProgram();
    gl.attachShader(program, compile(gl.VERTEX_SHADER, INK_VERTEX));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, INK_FRAGMENT));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error("Ink spread program linking failed");
    gl.useProgram(program);
    buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    const location = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, 2, gl.FLOAT, false, 0, 0);
    uniforms = Object.fromEntries(["from", "to", "fromRect", "toRect", "origin", "progress", "aspect", "roughness", "seed"].map((name) => [name, gl.getUniformLocation(program, "u_" + name)]));
    gl.uniform1i(uniforms.from, 0);
    gl.uniform1i(uniforms.to, 1);
    mode = "webgl";
  }
  function releaseGL() {
    if (!gl) return;
    textures.forEach((texture2) => gl.deleteTexture(texture2));
    textures.clear();
    if (snapshotTexture) gl.deleteTexture(snapshotTexture);
    snapshotTexture = null;
    if (buffer) gl.deleteBuffer(buffer);
    buffer = null;
    if (program) gl.deleteProgram(program);
    program = null;
    shaders.splice(0).forEach((shader) => gl.deleteShader(shader));
  }
  if (gl) {
    try {
      setupGL();
    } catch {
      releaseGL();
      mode = "image";
    }
  } else if (context) mode = "canvas2d";
  function texture(slide) {
    if (slide.snapshot) return snapshotTexture;
    let tex = textures.get(slide.src);
    if (tex) return tex;
    tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, images.get(slide.src));
    textures.set(slide.src, tex);
    return tex;
  }
  function background(node, slide) {
    node.style.backgroundImage = `url("${slide.src}")`;
    node.style.backgroundSize = options.fit === "cover" ? "cover" : "contain";
    node.style.backgroundRepeat = "no-repeat";
    node.style.backgroundPosition = "center";
  }
  function copyImage(ctx, slide) {
    if (slide.snapshot) {
      ctx.drawImage(snapshotCanvas, 0, 0, canvas.width, canvas.height);
      return;
    }
    const image = images.get(slide.src), [x, y, w, h] = slide.rect;
    ctx.drawImage(image, x * image.width, y * image.height, w * image.width, h * image.height, 0, 0, canvas.width, canvas.height);
  }
  function paint() {
    if (dead || !ready) return;
    scene.dataset.progress = progress.toFixed(4);
    scene.dataset.renderer = mode;
    if (mode === "webgl" && !lost) {
      gl.useProgram(program);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture(from));
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, texture(to));
      gl.uniform4fv(uniforms.fromRect, from.rect);
      gl.uniform4fv(uniforms.toRect, to.rect);
      gl.uniform2fv(uniforms.origin, origin);
      gl.uniform1f(uniforms.progress, progress);
      gl.uniform1f(uniforms.aspect, canvas.width / canvas.height);
      gl.uniform1f(uniforms.roughness, clamp(options.roughness ?? 0.6, 0, 1));
      gl.uniform1f(uniforms.seed, seed);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    } else if (mode === "canvas2d") {
      copyImage(context, from);
      if (progress > 0) {
        context.save();
        if (progress < 1) {
          const aspect = canvas.width / canvas.height, cx = origin[0] * aspect, cy = origin[1];
          const reach = Math.hypot(Math.max(cx, aspect - cx), Math.max(cy, 1 - cy)), r = -0.12 + (reach + 0.34) * progress;
          const strength = clamp(options.roughness ?? 0.6, 0, 1) * Math.sin(progress * Math.PI);
          context.beginPath();
          for (let i = 0; i <= 128; i++) {
            const angle = i / 128 * Math.PI * 2, wobble = (Math.sin(angle * 4 + seed) * 0.04 + Math.cos(angle * 7 + seed * 0.71) * 0.035 + Math.sin(angle * 13 + progress * 5) * 0.015) * strength;
            const radius = Math.max(0, r + wobble), x = (cx + Math.cos(angle) * radius) / aspect * canvas.width, y = (cy + Math.sin(angle) * radius) * canvas.height;
            if (!i) context.moveTo(x, y);
            else context.lineTo(x, y);
          }
          context.closePath();
          context.clip();
        }
        copyImage(context, to);
        context.restore();
      }
    }
    halos[0].style.opacity = String(0.18 * (1 - progress));
    halos[1].style.opacity = String(0.18 * progress);
    scene.dataset.draws = String(Number(scene.dataset.draws || 0) + 1);
  }
  function stop() {
    if (frame) scope.cancelAnimationFrame(frame);
    frame = 0;
    last = 0;
  }
  function announce() {
    photo.setAttribute("aria-label", `轻点晕开下一张照片：${slides[index].alt}`);
    status.textContent = `第 ${index + 1} 张，共 ${slides.length} 张。${slides[index].alt}`;
  }
  function finish() {
    stop();
    progress = 1;
    index = destination;
    from = to = slides[index];
    background(fallback, to);
    background(halos[0], to);
    background(halos[1], to);
    scene.dataset.index = String(index);
    scene.dataset.animating = "false";
    photo.setAttribute("aria-busy", "false");
    paint();
    announce();
    const emit = notify;
    notify = false;
    // The selection is announced at the start, so rapid inputs can interrupt it.
  }
  function tick(now) {
    frame = 0;
    if (dead || !visible || scope.document.hidden || progress >= 1) return;
    elapsed += last ? Math.min(50, now - last) : 0;
    last = now;
    const t = clamp(elapsed / clamp(options.duration ?? 900, 250, 2400), 0, 1);
    progress = 1 - Math.pow(1 - t, 1.7);
    paint();
    if (t >= 1) finish();
    else frame = scope.requestAnimationFrame(tick);
  }
  function resume() {
    if (!dead && ready && visible && !scope.document.hidden && progress < 1 && !frame) {
      if (scope.reduced() || mode === "image") finish();
      else {
        last = 0;
        frame = scope.requestAnimationFrame(tick);
      }
    }
  }
  function snapshot() {
    paint();
    if (mode === "webgl") {
      if (!snapshotTexture) {
        snapshotTexture = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, snapshotTexture);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      }
      gl.bindTexture(gl.TEXTURE_2D, snapshotTexture);
      gl.copyTexImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 0, 0, canvas.width, canvas.height, 0);
      return { snapshot: true, rect: [0, 1, 1, -1] };
    }
    if (!snapshotCanvas) snapshotCanvas = scope.document.createElement("canvas");
    snapshotCanvas.width = canvas.width;
    snapshotCanvas.height = canvas.height;
    snapshotCanvas.getContext("2d").drawImage(canvas, 0, 0);
    return { snapshot: true, rect: [0, 0, 1, 1] };
  }
  function choose(value, point2, user = false) {
    if (!ready || dead) return;
    const nextIndex = (Math.round(value) % slides.length + slides.length) % slides.length;
    if (nextIndex === destination) return;
    stop();
    from = progress < 1 && mode !== "image" ? snapshot() : slides[index];
    destination = nextIndex;
    to = slides[destination];
    origin = point2;
    seed += 2.173;
    progress = 0;
    elapsed = 0;
    notify = user;
    if (user) options.onIndexChange?.(destination);
    scene.dataset.target = String(destination);
    scene.dataset.origin = origin.map((n) => n.toFixed(4)).join(",");
    scene.dataset.animating = "true";
    photo.setAttribute("aria-busy", "true");
    background(halos[0], slides[index]);
    background(halos[1], to);
    if (scope.reduced() || mode === "image") {
      finish();
      return;
    }
    paint();
    resume();
  }
  function point(event, side) {
    if (!event.detail) return [side === "previous" ? 0.12 : side === "next" ? 0.88 : 0.5, 0.5];
    const box = card.getBoundingClientRect(), border = card.clientLeft * (box.width / card.offsetWidth), w = box.width - border * 2, h = box.height - border * 2;
    return [clamp((event.clientX - box.left - border) / w, 0, 1), clamp((event.clientY - box.top - border) / h, 0, 1)];
  }
  on(previous, "click", (event) => choose(destination - 1, point(event, "previous"), true));
  on(next, "click", (event) => choose(destination + 1, point(event, "next"), true));
  on(photo, "click", (event) => choose(destination + 1, point(event, "photo"), true));
  on(card, "keydown", (event) => {
    const values = { ArrowLeft: destination - 1, ArrowRight: destination + 1, Home: 0, End: slides.length - 1 };
    if (!(event.key in values)) return;
    event.preventDefault();
    event.stopPropagation();
    choose(values[event.key], [event.key === "ArrowLeft" ? 0.12 : event.key === "ArrowRight" ? 0.88 : 0.5, 0.5], true);
  });
  function resize() {
    if (dead) return;
    const box = card.getBoundingClientRect(), scale = box.width / card.offsetWidth, dpr = Math.min(scope.window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(card.clientWidth * scale * dpr)), h = Math.max(1, Math.round(card.clientHeight * scale * dpr));
    if (w === canvas.width && h === canvas.height) return;
    if (ready && progress < 1) finish();
    canvas.width = w;
    canvas.height = h;
    paint();
  }
  const resizeObserver = new scope.ResizeObserver(resize);
  resizeObserver.observe(scope.element);
  resizeObserver.observe(card);
  const intersection = new scope.IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    scene.dataset.visible = String(visible);
    if (visible) resume();
    else stop();
  });
  intersection.observe(scope.element);
  on(scope.document, "visibilitychange", () => {
    if (scope.document.hidden) stop();
    else resume();
  });
  const media = scope.matchMedia("(prefers-reduced-motion: reduce)");
  on(media, "change", () => {
    scope.controller.update({});
    if (scope.reduced() && ready) finish();
  });
  on(canvas, "webglcontextlost", (event) => {
    event.preventDefault();
    if (dead) return;
    lost = true;
    mode = "image";
    scene.dataset.renderer = mode;
    canvas.hidden = true;
    if (ready) finish();
  });
  on(canvas, "webglcontextrestored", () => {
    if (dead) return;
    lost = false;
    textures.clear();
    shaders.length = 0;
    snapshotTexture = null;
    try {
      setupGL();
      canvas.hidden = false;
      paint();
    } catch {
      mode = "image";
      canvas.hidden = true;
    }
  });
  function loadImage(src) {
    if (images.has(src)) return Promise.resolve(images.get(src));
    return new Promise((resolve, reject) => {
      const image = new scope.window.Image();
      image.crossOrigin = "anonymous";
      image.onload = () => {
        image.onload = image.onerror = null;
        if (dead) {
          reject(new Error("Unmounted"));
          return;
        }
        const prepared = scope.document.createElement("canvas");
        prepared.width = 1040; prepared.height = Math.round(1040 / aspect);
        const ctx = prepared.getContext("2d");
        const factor = (options.fit === "cover" ? Math.max : Math.min)(1040 / image.width, prepared.height / image.height);
        const w = image.width * factor, h = image.height * factor;
        ctx.fillStyle = options.paper || "#eee5dc"; ctx.fillRect(0, 0, 1040, prepared.height);
        ctx.drawImage(image, (1040 - w) / 2, (prepared.height - h) / 2, w, h);
        images.set(src, prepared);
        resolve(prepared);
      };
      image.onerror = () => {
        image.onload = image.onerror = null;
        reject(new Error("Image unavailable"));
      };
      image.src = src;
    });
  }
  async function loadSources(sources) {
    const version = ++loadVersion;
    let incoming = defaults;
    if (sources !== void 0) {
      if (!Array.isArray(sources) || sources.length < 1 || sources.length > 12 || sources.some((item) => !(typeof item === "string" ? item : item?.src))) {
        error.hidden = false;
        error.textContent = "请选择 1 到 12 张照片。";
        return;
      }
      incoming = sources.map((item, i) => ({ src: typeof item === "string" ? item : item.src, alt: typeof item === "string" ? `Photo ${i + 1}` : item.alt || `Photo ${i + 1}`, rect: [0, 0, 1, 1] }));
    }
    scene.dataset.loading = "true";
    try {
      await Promise.all([...new Set(incoming.map((slide) => slide.src))].map(loadImage));
      if (dead || version !== loadVersion) return;
      stop();
      slides = incoming;
      destination = (Math.round(options.index ?? 0) % slides.length + slides.length) % slides.length;
      to = from = slides[destination];
      notify = false;
      ready = true;
      error.hidden = true;
      scene.dataset.loading = "false";
      scene.dataset.target = String(destination);
      if (gl && !lost && mode === "webgl") {
        textures.forEach((tex) => gl.deleteTexture(tex));
        textures.clear();
      }
      resize();
      finish();
      canvas.hidden = mode === "image";
      photo.disabled = previous.disabled = next.disabled = false;
      scene.dataset.ready = "true";
      scope.body.dataset.motionReady = "true";
    } catch {
      if (dead || version !== loadVersion) return;
      scene.dataset.loading = "false";
      error.hidden = false;
      error.textContent = "照片暂时无法加载，可以切换到完整照片查看。";
      status.textContent = error.textContent;
    }
  }
  scene.dataset.index = "0";
  scene.dataset.target = "0";
  scene.dataset.animating = "false";
  scene.dataset.renderer = mode;
  photo.disabled = previous.disabled = next.disabled = true;
  resize();
  scope.ready();
  const boot = loadSources(options.images);
  scope.addCleanup(() => {
    dead = true;
    loadVersion++;
    stop();
    resizeObserver.disconnect();
    intersection.disconnect();
    releaseGL();
    if (gl && !gl.isContextLost()) gl.getExtension("WEBGL_lose_context")?.loseContext();
    images.clear();
    if (snapshotCanvas) {
      snapshotCanvas.width = 0;
      snapshotCanvas.height = 0;
      snapshotCanvas = null;
    }
    canvas.width = 0;
    canvas.height = 0;
  });
  return { ...scope.controller, update(nextOptions) {
    if (dead) return;
    const oldImages = options.images;
    options = { ...options, ...nextOptions };
    scope.controller.update(nextOptions);
    if (nextOptions.images !== void 0 && nextOptions.images !== oldImages) {
      boot.then(() => {
        if (!dead) loadSources(options.images);
      });
      return;
    }
    if (ready && Number.isFinite(nextOptions.index)) choose(nextOptions.index, [0.5, 0.5]);
    if (ready && scope.reduced() && progress < 1) finish();
    else paint();
  } };
}

// src/lib/motion-core/ink-spread-carousel-entry.js
/*! Lucide icons: Copyright (c) 2022 Lucide Contributors. ISC license.
ISC License

Copyright (c) 2026 Lucide Icons and Contributors

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

---

The following Lucide icons are derived from the Feather project:

airplay, alert-circle, alert-octagon, alert-triangle, aperture, arrow-down-circle, arrow-down-left, arrow-down-right, arrow-down, arrow-left-circle, arrow-left, arrow-right-circle, arrow-right, arrow-up-circle, arrow-up-left, arrow-up-right, arrow-up, at-sign, calendar, cast, check, chevron-down, chevron-left, chevron-right, chevron-up, chevrons-down, chevrons-left, chevrons-right, chevrons-up, circle, clipboard, clock, code, columns, command, compass, corner-down-left, corner-down-right, corner-left-down, corner-left-up, corner-right-down, corner-right-up, corner-up-left, corner-up-right, crosshair, database, divide-circle, divide-square, dollar-sign, download, external-link, feather, frown, hash, headphones, help-circle, info, italic, key, layout, life-buoy, link-2, link, loader, lock, log-in, log-out, maximize, meh, minimize, minimize-2, minus-circle, minus-square, minus, monitor, moon, more-horizontal, more-vertical, move, music, navigation-2, navigation, octagon, pause-circle, percent, plus-circle, plus-square, plus, power, radio, rss, search, server, share, shopping-bag, sidebar, smartphone, smile, square, table-2, tablet, target, terminal, trash-2, trash, triangle, tv, type, upload, x-circle, x-octagon, x-square, x, zoom-in, zoom-out

The MIT License (MIT) (for the icons listed above)

Copyright (c) 2013-present Cole Bemis

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

*/

const CSS = ".ib-scene{position:relative;display:grid;place-items:center;width:100%;height:500px;overflow:hidden;background:transparent;color:#6b514f;font-family:Arial,sans-serif}.ib-stage{position:relative;width:536px;height:436px;isolation:isolate}.ib-card{position:relative;width:100%;height:100%;border:8px solid #fffaf2;border-radius:18px;isolation:isolate;background:#eee5dc;box-shadow:0 8px 24px #7256511a;overflow:hidden}.ib-fallback,.ib-canvas,.ib-photo{position:absolute;inset:0;width:100%;height:100%;border-radius:10px}.ib-canvas{display:block;pointer-events:none}.ib-photo{z-index:1;cursor:pointer;touch-action:pan-y;border:0;background:transparent;color:inherit;padding:0}.ib-photo:focus-visible{outline:3px solid #bc7b8c;outline-offset:-6px}.ib-halo{position:absolute;inset:20px 12px -10px;filter:blur(22px);opacity:.14;pointer-events:none}.ib-nav{display:none}.ib-error{position:absolute;bottom:-26px;margin:0;font-size:14px;color:#8f4343}.ib-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}";
const MARKUP = "<div class=\"ib-scene\"><div class=\"ib-stage\"><div class=\"ib-halo\"></div><div class=\"ib-halo ib-halo--next\"></div><div class=\"ib-card\"><div class=\"ib-fallback\" aria-hidden=\"true\"></div><canvas class=\"ib-canvas\" aria-hidden=\"true\"></canvas><button class=\"ib-photo\" type=\"button\" aria-label=\"轻点晕开下一张照片\"></button><button class=\"ib-nav ib-nav--prev\" type=\"button\" tabindex=\"-1\" aria-hidden=\"true\"></button><button class=\"ib-nav ib-nav--next\" type=\"button\" tabindex=\"-1\" aria-hidden=\"true\"></button></div><p class=\"ib-error\" role=\"alert\" hidden></p><span class=\"ib-status ib-sr\" role=\"status\"></span></div></div>";
export function mountInkSpreadCarousel(target, options) { return createInkSpreadCarousel(target, options, CSS, MARKUP, "", []); }
