// Boss 12/17 5:22 AM: "Who's Hot" in red with flames coming off it, "Who's Cold" in blue with ice coming off it. No glow anywhere.
// The words are real text; the fire/ice is a canvas lined up on the letters' own shapes. It rests when off screen, and holds one still frame for reduced motion.
import { useEffect, useRef } from 'react';
const UP = 46, DN = 34, SIDE = 14;
function noise(x: number, y: number) { // smooth value noise, 0-1
  const h = (a: number, b: number) => { let n = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296 };
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v);
  return (h(i, j) * (1 - s) + h(i + 1, j) * s) * (1 - t) + (h(i, j + 1) * (1 - s) + h(i + 1, j + 1) * s) * t;
}
const FIRE = (() => { const st: [number, number[]][] = [[0, [90, 8, 4, 0]], [.16, [120, 14, 6, 0]], [.24, [176, 26, 8, 235]], [.42, [226, 62, 12, 255]], [.62, [247, 128, 20, 255]], [.82, [255, 196, 58, 255]], [1, [255, 240, 178, 255]]]; const o = new Uint8ClampedArray(1024);
  for (let i = 0; i < 256; i++) { const t = i / 255; let k = 0; while (k < st.length - 2 && t > st[k + 1][0]) k++; const [a, p] = st[k], [b, q] = st[k + 1], f = (t - a) / (b - a); for (let c = 0; c < 4; c++) o[i * 4 + c] = p[c] + (q[c] - p[c]) * f } return o })();

export default function HotCold({ kind, children }: { kind: 'hot' | 'cold'; children: string }) {
  const word = useRef<HTMLSpanElement>(null), cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = word.current!, c = cv.current!, still = matchMedia('(prefers-reduced-motion: reduce)').matches; let raf = 0, dead = false, seen = false, frame: ((t: number) => void) | null = null, last = 0, lastW = 0;
    const setup = () => {
      const st = getComputedStyle(el), w = Math.ceil(el.offsetWidth), h = Math.ceil(el.offsetHeight); if (!w) return; lastW = w;
      const W = w + SIDE * 2, H = h + UP + DN, dpr = kind === 'hot' ? 1 : Math.min(3, devicePixelRatio || 1);
      c.width = W * dpr; c.height = H * dpr; c.style.width = W + 'px'; c.style.height = H + 'px';
      const m = document.createElement('canvas'); m.width = W; m.height = H; const mx = m.getContext('2d', { willReadFrequently: true })!; mx.font = st.fontWeight + ' ' + st.fontSize + ' ' + st.fontFamily;
      const k = mx.measureText(children), asc = k.fontBoundingBoxAscent, desc = k.fontBoundingBoxDescent; const base = UP + (h - asc - desc) / 2 + asc; mx.fillText(children, SIDE, base);
      const d = mx.getImageData(0, 0, W, H).data, on = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && d[(y * W + x) * 4 + 3] > 110, x2 = c.getContext('2d')!;
      let top = H, bot = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (on(x, y)) { top = Math.min(top, y); bot = Math.max(bot, y) }
      if (kind === 'hot') {
        let a = new Float32Array(W * H), b = new Float32Array(W * H); const img = x2.createImageData(W, H), src: number[] = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (on(x, y)) src.push(y * W + x);
        const step = (n: number) => {
          for (const i of src) { const x = i % W, y = i / W | 0, f = noise(x / 9 + 40, n / 9 + y / 30); a[i] = Math.max(a[i], .35 + f * .75) }
          for (let y = 0; y < H - 2; y++) for (let x = 2; x < W - 2; x++) { const sway = (noise(x / 26, y / 20 + n / 13) - .5) * 3.2, sx = Math.max(1, Math.min(W - 2, x + sway)), q = sx | 0, f = sx - q, r = (y + 2) * W, r1 = (y + 1) * W;
            const v = (a[r + q] * (1 - f) + a[r + q + 1] * f) * .62 + (a[r1 + q] * (1 - f) + a[r1 + q + 1] * f) * .24 + (a[r + q - 1] + a[r + Math.min(W - 1, q + 2)]) * .07;
            b[y * W + x] = Math.max(0, v - .012 - noise(x / 6, y / 11 + n / 5) * .062) }
          [a, b] = [b, a] };
        const paint = () => { const o = img.data; for (let i = 0; i < a.length; i++) { const p = Math.min(255, a[i] * 255 | 0) * 4, y = i / W | 0, e = Math.min(1, y / 8); o[i * 4] = FIRE[p]; o[i * 4 + 1] = FIRE[p + 1]; o[i * 4 + 2] = FIRE[p + 2]; o[i * 4 + 3] = FIRE[p + 3] * e } x2.putImageData(img, 0, 0); /* charred edge so the red letters read over the fire */ x2.font = mx.font; x2.lineJoin = 'round'; x2.lineWidth = 6; x2.strokeStyle = '#1c0503'; x2.strokeText(children, SIDE, base) };
        let n = 0; for (; n < 70; n++) step(n); paint(); frame = () => { step(n++); paint() };
      } else {
        const tops: number[] = [], bots: number[] = []; for (let x = 0; x < W; x++) { let t = -1, e = -1; for (let y = 0; y < H; y++) if (on(x, y)) { if (t < 0) t = y; e = y } tops.push(t); bots.push(e) }
        // icicles: hang off flat undersides, biggest in the middle of a stroke, never two on top of each other
        const ic: { x: number; y: number; l: number; w: number }[] = []; let next = 0;
        for (let x = 3; x < W - 3; x++) { if (x < next || bots[x] < bot - (bot - top) * .3 || Math.abs(bots[x - 2] - bots[x + 2]) > 3 || bots[x - 2] < 0 || bots[x + 2] < 0) continue; const r = noise(x * 7.3, 5), l = r > .62 ? 15 + r * 13 : 5 + r * 11; ic.push({ x, y: bots[x] - 2, l, w: 2 + l * .085 }); next = x + 4 + Math.round(noise(x * 3.1, 9) * 4) }
        const draw = (t: number) => { x2.setTransform(dpr, 0, 0, dpr, 0, 0); x2.clearRect(0, 0, W, H);
          for (const i of ic) { const g = x2.createLinearGradient(i.x - i.w, 0, i.x + i.w, 0); g.addColorStop(0, '#5fb4f2'); g.addColorStop(.35, '#f4fbff'); g.addColorStop(.6, '#bfe3fb'); g.addColorStop(1, '#3f8fdc'); x2.fillStyle = g; x2.beginPath(); x2.moveTo(i.x - i.w, i.y); x2.quadraticCurveTo(i.x - i.w * .55, i.y + i.l * .45, i.x, i.y + i.l); x2.quadraticCurveTo(i.x + i.w * .55, i.y + i.l * .45, i.x + i.w, i.y); x2.closePath(); x2.fill() }
          // frozen snow piled on every top edge
          x2.fillStyle = '#f3faff'; for (let x = 1; x < W - 1; x++) for (let y = 1; y < H; y++) if (on(x, y) && !on(x, y - 1) && (y < top + (bot - top) * .34)) { const q = .9 + noise(x / 4.5, y / 9 + 3) * 2; x2.beginPath(); x2.arc(x + .5, y + .6, q, 0, 7); x2.fill() }
          // meltwater: the long ones drip
          ic.filter(i => i.l > 20).forEach((i, n) => { const p = ((t / 1000 + n * 1.37) % 4.2) / 4.2, grow = Math.min(1, p / .7), fall = Math.max(0, p - .7) / .3, y = i.y + i.l + fall * fall * 26; if (p < .25) return; x2.globalAlpha = fall > .75 ? (1 - fall) * 4 : 1; x2.fillStyle = '#cfeaff'; x2.beginPath(); x2.moveTo(i.x, y - 3.4 * grow); x2.quadraticCurveTo(i.x + 2.4 * grow, y + .6, i.x, y + 2 * grow); x2.quadraticCurveTo(i.x - 2.4 * grow, y + .6, i.x, y - 3.4 * grow); x2.fill(); x2.globalAlpha = 1 }) };
        draw(0); frame = draw;
      }
    };
    const loop = (t: number) => { if (dead || !seen) return; if (t - last > 32) { last = t; frame?.(t) } raf = requestAnimationFrame(loop) };
    const st = getComputedStyle(el); document.fonts.load(st.fontWeight + ' ' + st.fontSize + ' ' + st.fontFamily, children).catch(() => { }).then(() => { if (!dead) setup() });
    const io = new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; cancelAnimationFrame(raf); if (seen && !still) raf = requestAnimationFrame(loop) }); io.observe(c);
    const ro = new ResizeObserver(() => { if (lastW && el.offsetWidth && Math.ceil(el.offsetWidth) !== lastW) setup() }); ro.observe(el);
    return () => { dead = true; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect() };
  }, [kind, children]);
  return <span className={'hc ' + kind}><canvas ref={cv} aria-hidden="true" /><span ref={word}>{children}</span></span>;
}
