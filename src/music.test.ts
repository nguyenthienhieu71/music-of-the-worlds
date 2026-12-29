import { describe, expect, it } from 'vitest';
import data from './systems.json';
import { string } from './string';
import { chain, laps, midi, noteName, octaves, resonance, tempo, voices, wav, type System } from './music';

const all = data as System[], get = (n: string) => all.find((s) => s.name === n)!;
const text = (n: string) => chain(get(n)).map((c) => (c ? c.join(':') : '-')).join(' ');
describe('the sky', () => {
  it('has hundreds of systems, each sorted from the inside out', () => { expect(all.length).toBeGreaterThan(300); for (const s of all) { expect(s.planets.length).toBeGreaterThanOrEqual(3); s.planets.forEach((p, i) => { expect(p[1]).toBeGreaterThan(i ? s.planets[i - 1][1] : 0); }); } });
  it('finds the published chain of TRAPPIST-1', () => { expect(text('TRAPPIST-1')).toBe('8:5 5:3 3:2 3:2 4:3 3:2'); });
  it('finds the published chain of HD 110067', () => { expect(text('HD 110067')).toBe('3:2 3:2 3:2 4:3 4:3'); });
  it('finds the published chain of Kepler-223', () => { expect(text('Kepler-223')).toBe('4:3 3:2 4:3'); });
  it('does not see a rhythm where there is none', () => { expect(resonance(1, 1.23)).toBeNull(); expect(resonance(1, 9.4)).toBeNull(); expect(resonance(88, 224.7)).toBeNull(); });
});
describe('the notes', () => {
  it('keep the exact ratios of the orbits', () => { const v = voices(get('TRAPPIST-1'), 'true'); v.forEach((x) => { expect(x.lifted).toBe(0); expect(x.hz * x.days).toBeCloseTo(v[0].hz * v[0].days, 6); }); });
  it('are the orbit itself raised by whole octaves', () => { for (const s of all) for (const v of voices(s, 'true')) { const o = Math.log2(v.hz * v.days * 86400); expect(Math.abs(o - Math.round(o))).toBeLessThan(1e-6); } });
  it('can all be heard', () => { for (const s of all) for (const m of ['true', 'scale'] as const) for (const v of voices(s, m)) { expect(v.hz).toBeGreaterThan(55); expect(v.hz).toBeLessThan(1500); } });
  it('are all different on a scale', () => { for (const s of all) { const v = voices(s, 'scale'); expect(new Set(v.map((x) => Math.round(midi(x.hz)))).size).toBe(v.length); } });
  it('have their proper names', () => { expect(noteName(440)).toBe('A4'); expect(noteName(261.63)).toBe('C4'); expect(octaves(110, 440)).toBe(2); });
});
describe('the rhythm', () => {
  it('gives one note a lap, never twice and never missed', () => { const once = laps(1.51, 0, 100); let bits: number[] = []; for (let i = 0; i < 1000; i++) bits = bits.concat(laps(1.51, i / 10, (i + 1) / 10)); expect(bits.length).toBe(once.length); expect(once.length).toBe(66); expect(laps(2, 0, 4)).toEqual([2, 4]); expect(laps(2, 4, 5)).toEqual([]); });
  it('is neither frantic nor asleep', () => { for (const s of all) { const d = tempo(s), n = s.planets.reduce((k, p) => k + d / p[1], 0); expect(n).toBeGreaterThan(1.3); expect(n).toBeLessThan(6); expect(s.planets[0][1] / d).toBeGreaterThanOrEqual(0.4199); } });
});
it('writes a WAV file other programs can open', () => {
  const b = new DataView(wav(new Float32Array([0, 1, -2]), new Float32Array(3), 44100)); expect(b.byteLength).toBe(56); expect(b.getUint32(0)).toBe(0x52494646); expect(b.getUint32(40, true)).toBe(12); expect(b.getInt16(48, true)).toBe(32767); expect(b.getInt16(52, true)).toBe(-32767);
});
it('tunes the strings to within three cents', () => {
  for (const hz of [66, 125.76, 254.62, 641.41, 1028.21]) for (const rate of [44100, 48000]) {
    const d = string(rate, hz), n = Math.min(d.length, rate), at = (f: number) => { let a = 0, b = 0; for (let i = 0; i < n; i++) { const w = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / n); a += d[i] * w * Math.cos(2 * Math.PI * f * i / rate); b += d[i] * w * Math.sin(2 * Math.PI * f * i / rate); } return a * a + b * b; };
    let best = 0, top = 0; for (let c = -40; c <= 40; c++) { const e = at(hz * 2 ** (c / 1200)); if (e > top) { top = e; best = c; } }
    expect(Math.abs(best)).toBeLessThanOrEqual(3);
  }
});
