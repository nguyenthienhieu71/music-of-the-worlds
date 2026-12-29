/** A plucked string after Karplus and Strong: a burst of noise going round a loop as long as one wave. */
export function string(rate: number, hz: number) {
  const secs = Math.min(5, 1.6 + 420 / hz), n = Math.floor(rate * secs), out = new Float32Array(n), keep = 0.001 ** (1 / (hz * secs * 0.9));
  // the averaging below delays by half a sample, so the loop is that much shorter; the rest is read between two samples
  const loop = rate / hz - 0.5, size = Math.floor(loop), frac = loop - size, len = size + 1, line = new Float32Array(len);
  let soft = 0; for (let i = 0; i < len; i++) { soft += 0.55 * (Math.random() * 2 - 1 - soft); line[i] = soft; }
  const raw = line.slice(); let mean = 0; for (let i = 0; i < len; i++) { line[i] = raw[i] - 0.8 * raw[(i + Math.floor(size * 0.86)) % len]; mean += line[i] / len; }      // plucked near the bridge, like a zither
  for (let i = 0; i < len; i++) line[i] -= mean;
  let w = 0, last = 0, peak = 0;
  for (let i = 0; i < n; i++) { const v = (1 - frac) * line[(w + 1) % len] + frac * line[w]; line[w] = (v + last) * 0.5 * keep; last = v; w = (w + 1) % len; out[i] = v; peak = Math.max(peak, Math.abs(v)); }
  const fade = Math.floor(rate * 0.2); for (let i = 0; i < n; i++) out[i] *= 0.9 / peak * Math.min(1, (n - i) / fade);
  return out;
}
