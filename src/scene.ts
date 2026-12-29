import { laps, type System, type Voice } from './music';
const TAU = Math.PI * 2, clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/** colour of a star of this temperature, near enough for the eye */
export function starColour(teff: number): [number, number, number] {
  const s: [number, [number, number, number]][] = [[2400, [255, 118, 58]], [3500, [255, 164, 96]], [4700, [255, 205, 150]], [5800, [255, 236, 208]], [7000, [226, 234, 255]], [10000, [170, 196, 255]]];
  for (let i = 1; i < s.length; i++) if (teff <= s[i][0] || i === s.length - 1) { const k = clamp((teff - s[i - 1][0]) / (s[i][0] - s[i - 1][0])); return s[i - 1][1].map((v, c) => Math.round(v + (s[i][1][c] - v) * k)) as [number, number, number]; }
  return s[0][1];
}
/** scorched, mild or frozen; nudged by place so that neighbours never look the same */
export function tint(v: Voice, i: number, n: number): [number, number, number] {
  const hot = clamp(((v.heat ?? 900 - 700 * i / n) - 150) / 1000), k = 0.6 * i / Math.max(1, n - 1) + 0.4 * (1 - hot), h = k < 0.42 ? 16 + 36 * k / 0.42 : k < 0.55 ? 52 + 108 * (k - 0.42) / 0.13 : 160 + 66 * (k - 0.55) / 0.45, l = 0.67 + (i % 2) * 0.06;
  const f = (k: number) => { const q = (k + h / 30) % 12; return Math.round(255 * (l - 0.85 * Math.min(l, 1 - l) * Math.max(-1, Math.min(q - 3, 9 - q, 1)))); };
  return [f(0), f(8), f(4)];
}
const css = (c: [number, number, number], a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

export class Scene {
  private g: CanvasRenderingContext2D; private s: CanvasRenderingContext2D; private dust: [number, number, number, number][] = [];
  private w = 0; private h = 0; private cx = 0; private cy = 0; private R = 0; private flat = 0.5; private rings: number[] = []; private spots: { x: number; y: number; r: number }[] = [];
  system!: System; voices: Voice[] = []; mute = new Set<number>(); hover = -1; colours: [number, number, number][] = [];
  constructor(private c: HTMLCanvasElement, private sheet: HTMLCanvasElement) { this.g = c.getContext('2d', { alpha: false })!; this.s = sheet.getContext('2d')!; for (let i = 0; i < 420; i++) this.dust.push([Math.random(), Math.random(), Math.random() ** 4, Math.random()]); }
  set(s: System, v: Voice[]) {
    this.system = s; this.voices = v; this.colours = v.map((x, i) => tint(x, i, v.length));
    // real distances follow Kepler (P to the 2/3); squeezed so that every orbit fits, with room to breathe
    const a = v.map((x) => x.days ** (2 / 3)), n = v.length, lo = Math.log(a[0]), hi = Math.log(a[n - 1]);
    this.rings = a.map((x, i) => 0.24 + 0.76 * (0.5 * (Math.log(x) - lo) / Math.max(1e-6, hi - lo) + 0.5 * i / Math.max(1, n - 1)));
  }
  /** The part of the screen the page leaves free, in CSS pixels. */
  place(left: number, top: number, right: number, bottom: number) {
    const d = Math.min(devicePixelRatio || 1, 2);
    for (const [c, g] of [[this.c, this.g], [this.sheet, this.s]] as const) { const w = Math.round(c.clientWidth * d), h = Math.round(c.clientHeight * d); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } g.setTransform(d, 0, 0, d, 0, 0); }
    this.w = this.c.clientWidth; this.h = this.c.clientHeight; const w = right - left, h = bottom - top;
    this.flat = clamp(h / w, 0.4, 0.86); this.R = Math.min(w / 2, h / 2 / this.flat) * 0.93; this.cx = (left + right) / 2; this.cy = (top + bottom) / 2;
  }
  private at(r: number, a: number): [number, number] { return [this.cx + Math.sin(a) * r, this.cy + Math.cos(a) * r * this.flat]; }           // a = 0 is straight toward you, on the line
  pick(x: number, y: number) { let best = -1, d = 26; this.spots.forEach((p, i) => { const q = Math.hypot(p.x - x, p.y - y) - p.r; if (q < d) { d = q; best = i; } }); return best; }

  draw(day: number, rate: number, time: number, label: (i: number) => string) {
    const { g, voices: v, R } = this, warm = starColour(this.system.teff ?? 9000), n = v.length;
    g.globalCompositeOperation = 'source-over'; g.fillStyle = '#05050c'; g.fillRect(0, 0, this.w, this.h);
    const back = g.createRadialGradient(this.cx, this.cy, 0, this.cx, this.cy, R * 1.5); back.addColorStop(0, css(warm, 0.2)); back.addColorStop(0.35, css(warm, 0.06)); back.addColorStop(1, css(warm, 0)); g.fillStyle = back; g.fillRect(0, 0, this.w, this.h);
    for (const [x, y, b, p] of this.dust) { g.fillStyle = `rgba(220,226,255,${0.14 + b * 0.75 * (0.8 + 0.2 * Math.sin(time * (0.4 + p) + p * 40))})`; const s = 0.8 + b * 1.4; g.fillRect(x * this.w, y * this.h, s, s); }
    g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    // the line where notes are born
    const [, y1] = this.at(R * 1.04, 0), beam = g.createLinearGradient(0, this.cy, 0, y1); beam.addColorStop(0, css(warm, 0.75)); beam.addColorStop(1, css(warm, 0.1)); g.strokeStyle = beam; g.lineWidth = 1.5; g.beginPath(); g.moveTo(this.cx, this.cy); g.lineTo(this.cx, y1); g.stroke();
    const marks: (() => void)[] = []; this.spots = [];
    for (let i = 0; i < n; i++) {
      const r = this.rings[i] * R, c = this.colours[i], off = this.mute.has(i), turn = day / v[i].days, lap = turn - Math.floor(turn), since = rate > 0 ? lap * v[i].days / rate : 9, a = lap * TAU;
      const ring = off || turn < 1e-9 ? 0 : Math.exp(-since * 1.5), dim = off ? 0.25 : this.hover >= 0 && this.hover !== i ? 0.5 : 1, waves = 5 + i * 2 + Math.round(v[i].hz / 90);
      // the orbit is a string: it shakes for a moment after each note
      const N = 220, swing = ring * (3 + 5 * v[i].loud) * Math.cos(since * 34); g.beginPath();
      for (let k = 0; k <= N; k++) { const q = k / N * TAU, [x, y] = this.at(r + (ring > 0.01 ? swing * Math.sin(q * waves) : 0), q); if (k) g.lineTo(x, y); else g.moveTo(x, y); }
      if (ring > 0.05) { g.strokeStyle = css(c, 0.22 * ring); g.lineWidth = 7; g.stroke(); } g.strokeStyle = css(c, (0.2 + 0.8 * ring) * dim); g.lineWidth = 1.1 + ring; g.stroke();
      // tail
      const seg = 40, long = Math.min(1.5, 0.55 + 14 / r); g.lineWidth = 2.4;
      for (let k = 0; k < seg; k++) { const p = this.at(r, a - long * k / seg), q = this.at(r, a - long * (k + 1) / seg); g.strokeStyle = css(c, (1 - k / seg) ** 2 * 0.75 * dim); g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); }
      if (ring > 0.02) { const [x, y] = this.at(r, 0), s = 10 + 70 * (1 - ring), f = g.createRadialGradient(x, y, 0, x, y, s); f.addColorStop(0, css(c, 0.9 * ring)); f.addColorStop(1, css(c, 0)); g.fillStyle = f; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); }
      const [x, y] = this.at(r, a), size = clamp(3.2 + 4.2 * Math.log2(1 + v[i].radius), 4.5, 21) * clamp(R / 400, 0.6, 1.15) * (1 + 0.22 * ring); this.spots.push({ x, y, r: size });
      marks.push(() => {
        const halo = g.createRadialGradient(x, y, size * 0.6, x, y, size * 3); halo.addColorStop(0, css(c, 0.4 * dim)); halo.addColorStop(1, css(c, 0)); g.globalCompositeOperation = 'lighter'; g.fillStyle = halo; g.beginPath(); g.arc(x, y, size * 3, 0, TAU); g.fill();
        g.globalCompositeOperation = 'source-over'; const d = Math.hypot(this.cx - x, this.cy - y) || 1, ux = (this.cx - x) / d, uy = (this.cy - y) / d, ball = g.createRadialGradient(x + ux * size * 0.55, y + uy * size * 0.55, size * 0.1, x, y, size * 1.05);
        ball.addColorStop(0, css(c.map((q) => Math.min(255, q + 70)) as [number, number, number])); ball.addColorStop(0.45, css(c)); ball.addColorStop(1, css(c.map((q) => q * 0.12) as [number, number, number])); g.globalAlpha = off ? 0.4 : 1; g.fillStyle = ball; g.beginPath(); g.arc(x, y, size, 0, TAU); g.fill();
        if (this.system.planets[i][0] === 'Saturn') { g.strokeStyle = css(c, 0.8); g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, size * 1.9, size * 0.6, -0.3, 0, TAU); g.stroke(); }
        g.globalAlpha = 1; g.font = '600 14px "Be Vietnam Pro",sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = `rgba(246,239,230,${0.92 * dim})`; g.shadowColor = '#05050c'; g.shadowBlur = 6; g.fillText(label(i), x + size + 7, y); g.shadowBlur = 0;
      });
    }
    // far side, then the star, then the near side
    const order = marks.map((f, i) => [this.spots[i].y, f] as const).sort((a, b) => a[0] - b[0]);
    order.filter((o) => o[0] < this.cy).forEach((o) => o[1]());
    const S = R * 0.1 * (1 + 0.015 * Math.sin(time * 1.3)); g.globalCompositeOperation = 'lighter';
    for (const [k, a] of [[5.5, 0.2], [2.6, 0.45], [1.5, 0.6]]) { const f = g.createRadialGradient(this.cx, this.cy, 0, this.cx, this.cy, S * k); f.addColorStop(0, css(warm, a)); f.addColorStop(1, css(warm, 0)); g.fillStyle = f; g.beginPath(); g.arc(this.cx, this.cy, S * k, 0, TAU); g.fill(); }
    g.globalCompositeOperation = 'source-over'; const core = g.createRadialGradient(this.cx, this.cy, 0, this.cx, this.cy, S); core.addColorStop(0, '#fffdf8'); core.addColorStop(0.7, css(warm.map((q) => Math.min(255, q + 40)) as [number, number, number])); core.addColorStop(1, css(warm)); g.fillStyle = core; g.beginPath(); g.arc(this.cx, this.cy, S, 0, TAU); g.fill();
    order.filter((o) => o[0] >= this.cy).forEach((o) => o[1]());
    this.score(day, rate);
  }
  /** what is about to be played: one row a planet, moving toward the line on the left */
  private score(day: number, rate: number) {
    const { s, voices: v } = this, w = this.sheet.clientWidth, h = this.sheet.clientHeight; s.clearRect(0, 0, w, h); if (!w) return;
    const n = v.length, x0 = Math.max(30, w * 0.07), px = clamp(w / 13, 34, 92), row = (i: number) => h - (i + 0.5) * h / n;                                                       // pixels for one second; deep notes at the bottom
    const order = v.map((_, i) => i).sort((a, b) => v[a].hz - v[b].hz), line = new Array<number>(n); order.forEach((i, k) => { line[i] = k; });
    for (let i = 0; i < n; i++) { s.strokeStyle = css(this.colours[i], this.mute.has(i) ? 0.1 : 0.24); s.lineWidth = 1; s.beginPath(); s.moveTo(0, row(line[i])); s.lineTo(w, row(line[i])); s.stroke(); }
    s.strokeStyle = 'rgba(246,239,230,.75)'; s.lineWidth = 2; s.beginPath(); s.moveTo(x0, 0); s.lineTo(x0, h); s.stroke();
    for (let i = 0; i < n; i++) {
      const c = this.colours[i], off = this.mute.has(i), from = day - x0 / px * rate, all = laps(v[i].days, Math.max(-v[i].days * 0.5, from), day + (w - x0) / px * rate); if (from < 0) all.unshift(0);
      for (const t of all) { const x = x0 + (t - day) / rate * px, past = x < x0, k = past ? Math.max(0, 1 - (x0 - x) / x0) : 1, size = clamp(2.8 + v[i].loud * 3.4, 3, Math.max(3, h / n * 0.46)) * (past ? 1 + 0.5 * k : 1); s.fillStyle = css(c, (off ? 0.2 : 1) * (past ? k * 0.8 : 0.92)); s.beginPath(); s.arc(x, row(line[i]), size, 0, TAU); s.fill(); }
    }
  }
}
