// Every sound is made here, nothing is sampled. The same code plays live and renders the file you download.
import type { Voice } from './music';
import { string } from './string';
export type Tool = 'zither' | 'bell' | 'breath';

export const LEVEL = 2;
export interface Desk { ctx: BaseAudioContext; dry: GainNode; wet: GainNode; out: GainNode }
export function desk(ctx: BaseAudioContext): Desk {
  const out = ctx.createGain(), squeeze = ctx.createDynamicsCompressor(), dry = ctx.createGain(), wet = ctx.createGain(), hall = ctx.createConvolver();
  squeeze.threshold.value = -16; squeeze.ratio.value = 5; squeeze.attack.value = 0.004; squeeze.release.value = 0.25;
  const n = Math.floor(ctx.sampleRate * 4.2), ir = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let low = 0; for (let i = 0; i < n; i++) { const t = i / n, k = 0.12 + 0.6 * (1 - t) ** 3; low += k * (Math.random() * 2 - 1 - low); d[i] = low * (1 - t) ** 3.2 * Math.min(1, i / 900); } }
  hall.buffer = ir; dry.gain.value = 0.62; wet.gain.value = 0.62;
  dry.connect(squeeze); wet.connect(hall).connect(squeeze); squeeze.connect(out).connect(ctx.destination); out.gain.value = LEVEL;
  return { ctx, dry, wet, out };
}
const strings = new Map<string, AudioBuffer>();
function pluck(ctx: BaseAudioContext, hz: number) {
  const key = `${hz.toFixed(2)}@${ctx.sampleRate}`; let b = strings.get(key); if (b) return b;
  const d = string(ctx.sampleRate, hz); b = ctx.createBuffer(1, d.length, ctx.sampleRate); b.copyToChannel(d, 0);
  if (strings.size > 80) strings.clear(); strings.set(key, b); return b;
}
export function play(d: Desk, v: Voice, when: number, tool: Tool, level = 1) {
  const { ctx } = d, g = ctx.createGain(), pan = ctx.createStereoPanner(), loud = v.loud * level * (v.hz < 130 ? 1.15 : v.hz > 700 ? 0.75 : 1); pan.pan.value = v.pan; g.connect(pan); pan.connect(d.dry); pan.connect(d.wet);
  const osc = (type: OscillatorType, hz: number, amp: AudioNode, end: number) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = hz; o.connect(amp); o.start(when); o.stop(end); return o; };
  if (tool === 'zither') {
    const s = ctx.createBufferSource(), tone = ctx.createBiquadFilter(); s.buffer = pluck(ctx, v.hz); tone.type = 'lowpass'; tone.frequency.setValueAtTime(Math.min(9000, 2400 + v.hz * 6), when); tone.frequency.exponentialRampToValueAtTime(900 + v.hz * 1.5, when + 1.2);
    // the slow bend a left hand gives the string
    s.detune.setValueAtTime(0, when + 0.16); for (let i = 1; i < 9; i++) s.detune.linearRampToValueAtTime((i % 2 ? 1 : -1) * 13 * (1 - i / 9), when + 0.16 + i * 0.09);
    g.gain.value = 0.62 * loud; s.connect(tone).connect(g); s.start(when);
  } else if (tool === 'bell') {
    const end = when + 4.5; g.gain.setValueAtTime(0.0001, when); g.gain.exponentialRampToValueAtTime(0.3 * loud, when + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, end);
    for (const [k, a, t] of [[1, 1, 1], [2.756, 0.32, 0.45], [5.404, 0.14, 0.2], [2, 0.18, 0.7]]) { if (v.hz * k > 9000) continue; const q = ctx.createGain(); q.gain.setValueAtTime(a, when); q.gain.exponentialRampToValueAtTime(0.0001, when + 4.5 * t); q.connect(g); osc('sine', v.hz * k, q, end); }
  } else {
    const end = when + 3.6, f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(v.hz * 1.2, when); f.frequency.linearRampToValueAtTime(v.hz * 4, when + 0.7); f.frequency.linearRampToValueAtTime(v.hz, end); f.connect(g);
    g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(0.13 * loud, when + 0.45); g.gain.setTargetAtTime(0, when + 1.1, 0.6);
    osc('sawtooth', v.hz, f, end).detune.value = -7; osc('sawtooth', v.hz, f, end).detune.value = 7; osc('triangle', v.hz / 2, f, end);
  }
}
/** A low chord under everything, for the star: hotter stars sound brighter. */
export function hum(d: Desk, hz: number, teff: number, from: number) {
  const { ctx } = d, g = ctx.createGain(), f = ctx.createBiquadFilter(), sway = ctx.createOscillator(), depth = ctx.createGain(); let low = hz; while (low > 82) low /= 2; while (low < 41) low *= 2;
  f.type = 'lowpass'; f.Q.value = 1.5; f.frequency.value = 90 + teff / 22; sway.frequency.value = 0.07; depth.gain.value = teff / 60; sway.connect(depth).connect(f.frequency); f.connect(g); g.connect(d.dry); g.connect(d.wet);
  const nodes: OscillatorNode[] = [sway]; for (const [k, a, t] of [[1, 0.5, -4], [1, 0.5, 5], [2, 0.28, 3], [3, 0.12, -3]]) { const o = ctx.createOscillator(), q = ctx.createGain(); o.type = 'sawtooth'; o.frequency.value = low * k; o.detune.value = t; q.gain.value = a; o.connect(q).connect(f); nodes.push(o); }
  nodes.forEach((o) => o.start(from)); g.gain.setValueAtTime(0, from); g.gain.linearRampToValueAtTime(0.16, from + 3);
  return { stop() { const t = ctx.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, 0.3); nodes.forEach((o) => o.stop(t + 2)); } };
}
