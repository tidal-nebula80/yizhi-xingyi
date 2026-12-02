/** Image Dust: source colour sampling, noise-delayed release and curling typed-array particles. */
export function createPhotoDust(canvas,image,rect,onDone){
 let frame=0,dead=false,last=0,start=performance.now();
 const document=canvas.ownerDocument;
 const left=Math.max(0,rect.x-100),top=Math.max(0,rect.y-150),vw=Math.max(1,Math.ceil(Math.min(innerWidth-left,rect.width+200))),vh=Math.max(1,Math.ceil(Math.min(innerHeight-top,rect.height+220)));
 canvas.width=vw;canvas.height=vh;Object.assign(canvas.style,{left:left+'px',top:top+'px',width:vw+'px',height:vh+'px'});
 const dustCtx=canvas.getContext('2d'),cw=Math.max(1,Math.round(rect.width)),ch=Math.max(1,Math.round(rect.height)),ox=Math.round(rect.x-left),oy=Math.round(rect.y-top);
 const off=document.createElement('canvas');off.width=cw;off.height=ch;const octx=off.getContext('2d');
 octx.drawImage(image,0,0,cw,ch);
  function hash2(x, y) {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
    return n - Math.floor(n);
  }

  function valueNoise(x, y) {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx);
    const uy = fy * fy * (3 - 2 * fy);
    const a = hash2(ix, iy);
    const b = hash2(ix + 1, iy);
    const c = hash2(ix, iy + 1);
    const d = hash2(ix + 1, iy + 1);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  }

  function fbm2D(x, y) {
    return (
      0.56 * valueNoise(x, y) +
      0.28 * valueNoise(x * 2.07 + 11.3, y * 2.07 + 4.7) +
      0.16 * valueNoise(x * 4.13 + 27.1, y * 4.13 + 19.4)
    );
  }


    const imgData = octx.getImageData(0, 0, cw, ch).data;

    const step = Math.max(2, Math.ceil(Math.sqrt(cw*ch/65000)));
    const maxCount = Math.ceil(cw / step) * Math.ceil(ch / step);

    const pxArr = new Float32Array(maxCount);
    const pyArr = new Float32Array(maxCount);
    const vxArr = new Float32Array(maxCount);
    const vyArr = new Float32Array(maxCount);
    const detachArr = new Float32Array(maxCount);
    const lifeArr = new Float32Array(maxCount);
    const seedArr = new Float32Array(maxCount);
    const rArr = new Uint8Array(maxCount);
    const gArr = new Uint8Array(maxCount);
    const bArr = new Uint8Array(maxCount);

    let count = 0;
    for (let y = 0; y < ch; y += step) {
      const ny = y / ch;
      for (let x = 0; x < cw; x += step) {
        const idx = (y * cw + x) * 4;
        if (imgData[idx + 3] < 40) continue;

        const nx = x / cw;
        const nVal = fbm2D(nx * 4.2, ny * 5.0);
        const diag = nx * 0.68 + ny * 0.32;
        const jitter = (Math.random() - 0.5) * 0.16;
        const detachT = Math.max(0.06, 0.06 + diag * .48 + nVal * 0.30 + jitter);

        pxArr[count] = ox + x;
        pyArr[count] = oy + y;

        const angle = -Math.PI * 0.52 + (nx - 0.5) * 0.42 + (Math.random() - 0.5) * 0.65;
        const speed = 26 + Math.random() * 64 + (1 - ny) * 28;
        vxArr[count] = Math.cos(angle) * speed * 0.52;
        vyArr[count] = Math.sin(angle) * speed - 16;

        detachArr[count] = detachT;
        lifeArr[count] = 1.0 + Math.random() * .65;
        seedArr[count] = Math.random() * Math.PI * 2;

        rArr[count] = imgData[idx];
        gArr[count] = imgData[idx + 1];
        bArr[count] = imgData[idx + 2];
        count++;
      }
    }

    dustCtx.clearRect(0, 0, vw, vh);
    dustCtx.drawImage(off, ox, oy);


    const frameBuf = dustCtx.createImageData(vw, vh);
    const bufData = frameBuf.data;

    canvas.dataset.particles=String(count);
    const draw=(elapsed,dt)=>{
      bufData.fill(0);

      let alive = 0;

      for (let i = 0; i < count; i++) {
        const age = elapsed - detachArr[i];
        let x = pxArr[i];
        let y = pyArr[i];
        let alpha = 255;
        let r = rArr[i];
        let g = gArr[i];
        let b = bArr[i];

        if (age > 0) {
          const normAge = age / lifeArr[i];
          if (normAge >= 1) continue;

          const swirl = Math.sin(elapsed * 3.0 + seedArr[i] + y * 0.016);
          vxArr[i] += swirl * 20 * dt;
          vyArr[i] -= 30 * dt;
          vxArr[i] *= 0.986;
          vyArr[i] *= 0.992;

          x += vxArr[i] * dt;
          y += vyArr[i] * dt;
          pxArr[i] = x;
          pyArr[i] = y;

          const ash = Math.min(0.62, normAge * 0.72);
          const lum = (r * 0.299 + g * 0.587 + b * 0.114) * 0.86;
          r = (r * (1 - ash) + lum * ash) | 0;
          g = (g * (1 - ash) + lum * ash) | 0;
          b = (b * (1 - ash) + lum * ash) | 0;

          const fade = 1 - Math.pow(normAge, 1.65);
          alpha = (fade * 250) | 0;
        }

        alive++;

        const ix = x | 0;
        const iy = y | 0;
        if (ix < 0 || iy < 0 || ix >= vw - 2 || iy >= vh - 2) continue;

        const drawSize = age > .42 ? 1 : step;

        for (let dy = 0; dy < drawSize; dy++) {
          const rowOffset = (iy + dy) * vw;
          for (let dx = 0; dx < drawSize; dx++) {
            const p = (rowOffset + ix + dx) * 4;
            if (alpha >= bufData[p + 3]) {
              bufData[p] = r;
              bufData[p + 1] = g;
              bufData[p + 2] = b;
              bufData[p + 3] = alpha;
            }
          }
        }
      }

      dustCtx.putImageData(frameBuf, 0, 0);


      return alive>0&&elapsed<2.8;
    };

 function tick(now){if(dead)return;const elapsed=(now-start)/1000,dt=Math.min(.04,last?(now-last)/1000:1/60);last=now;if(draw(elapsed,dt))frame=requestAnimationFrame(tick);else onDone();}
 frame=requestAnimationFrame(tick);
 return()=>{dead=true;cancelAnimationFrame(frame);canvas.width=1;canvas.height=1;off.width=1;off.height=1;};
}
