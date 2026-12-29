// How a planetary system becomes a score. One lap is one note, and the note is the lap itself, raised by whole octaves.
export type Row = [string, number, number | null, number | null];             // letter, period in days, radius in Earths, temperature in K
export interface System { name: string; pc: number | null; teff: number | null; planets: Row[] }
export type Tuning = 'true' | 'scale';
export interface Voice { name: string; days: number; hz: number; lifted: number; radius: number; heat: number | null; loud: number; pan: number }

const DAY = 86400, LOW = 65.4, TOP = 1046.5;
/** Raise by whole octaves, so that ratios between planets stay exactly what they are in the sky. */
export const octaves = (hz: number, from: number) => Math.ceil(Math.log2(from / hz) - 1e-9);
export const midi = (hz: number) => 69 + 12 * Math.log2(hz / 440), hertz = (m: number) => 440 * 2 ** ((m - 69) / 12);
const NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
export function noteName(hz: number) { const m = Math.round(midi(hz)); return NAMES[(m % 12 + 12) % 12] + (Math.floor(m / 12) - 1); }

const MINOR = [0, 3, 5, 7, 10], MAJOR = [0, 2, 4, 7, 9];
export function voices(s: System, tuning: Tuning): Voice[] {
  const shift = octaves(1 / (s.planets[0][1] * DAY), TOP / 2);                                  // the same for everybody
  const out = s.planets.map(([name, days, radius, heat], i): Voice => {
    let hz = 2 ** shift / (days * DAY); const lifted = hz < LOW ? octaves(hz, LOW) : 0; hz *= 2 ** lifted;      // too deep to hear: a few more octaves
    return { name, days, hz, lifted, radius: radius ?? 2, heat, loud: 0.55 + 0.45 * Math.min(1, Math.log2(1 + (radius ?? 2)) / 3.6), pan: s.planets.length > 1 ? (i / (s.planets.length - 1) * 2 - 1) * (i % 2 ? -0.6 : 0.6) : 0 };
  });
  if (tuning === 'scale') {
    // cool red stars get a minor scale, hotter ones a major scale; rooted on the outermost planet
    const root = Math.round(midi(out[out.length - 1].hz)), steps = (s.teff ?? 5000) < 4500 ? MINOR : MAJOR, used = new Set<number>(), notes: number[] = [];
    for (let o = -6; o < 7; o++) for (const k of steps) notes.push(root + o * 12 + k);
    for (const v of out) { const m = midi(v.hz), best = notes.filter((x) => !used.has(x) && hertz(x) > LOW * 0.9).sort((a, b) => Math.abs(a - m) - Math.abs(b - m))[0]; used.add(best); v.hz = hertz(best); }
  }
  return out;
}
/** Days of planet time in one second of music, so that every system plays about the same number of notes a second. */
export function tempo(s: System, notes = 2.2) { const all = s.planets.reduce((k, p) => k + 1 / p[1], 0); return Math.min(notes / all, s.planets[0][1] / 0.42); }
/** Laps finished in the stretch (from, to]. They all start on the line together. */
export function laps(days: number, from: number, to: number) { const out: number[] = []; for (let k = Math.floor(from / days + 1e-9) + 1; k * days <= to + 1e-9; k++) out.push(k * days); return out; }

/** Two neighbours that keep time with each other: "3:2" means three laps inside for every two outside. */
export function resonance(inner: number, outer: number): [number, number] | null {
  const r = outer / inner; let best: [number, number] | null = null, score = 1;
  for (let order = 1; order <= 3; order++) for (let q = 1; q <= 7; q++) {
    const p = q + order; if (p > 9 || gcd(p, q) > 1) continue;
    const off = Math.abs(r / (p / q) - 1) / [0, 0.016, 0.008, 0.004][order];            // the odder the ratio, the closer it has to be
    if (off < score) { score = off; best = [p, q]; }
  }
  return best;
}
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
export const chain = (s: System) => s.planets.slice(1).map((p, i) => resonance(s.planets[i][1], p[1]));

/** 16-bit stereo WAV */
export function wav(l: Float32Array, r: Float32Array, rate: number) {
  const n = l.length, b = new DataView(new ArrayBuffer(44 + n * 4)), w = (o: number, s: string) => [...s].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); b.setUint32(4, 36 + n * 4, true); w(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 2, true); b.setUint32(24, rate, true); b.setUint32(28, rate * 4, true); b.setUint16(32, 4, true); b.setUint16(34, 16, true); w(36, 'data'); b.setUint32(40, n * 4, true);
  for (let i = 0; i < n; i++) { b.setInt16(44 + i * 4, Math.max(-1, Math.min(1, l[i])) * 32767, true); b.setInt16(46 + i * 4, Math.max(-1, Math.min(1, r[i])) * 32767, true); }
  return b.buffer;
}
