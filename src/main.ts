import './style.css';
import data from './systems.json';
import { chain, laps, noteName, tempo, voices, wav, type System, type Tuning } from './music';
import { Scene } from './scene';
import { LEVEL, desk, hum, play, type Desk, type Tool } from './sound';
import { current, heading, has, num, setLang, span, star, t, world, type Key } from './words';

const $ = <T extends HTMLElement>(s: string) => document.querySelector(s) as T;
const all = data as System[], LY = 3.2616, FIRST = ['TRAPPIST-1', 'HD 110067', 'Sun', 'TOI-178', 'Kepler-223', 'K2-138', 'Kepler-90', 'TOI-1136'];
const TOOLS: Tool[] = ['zither', 'bell', 'breath'], TUNINGS: Tuning[] = ['true', 'scale'];
const named = (n: string) => all.find((s) => s.name.toLowerCase() === n.toLowerCase());
const scene = new Scene($<HTMLCanvasElement>('#stage'), $<HTMLCanvasElement>('#score'));
let system = named(decodeURIComponent(location.hash.slice(1))) ?? named('TRAPPIST-1')!, tool: Tool = 'zither', tuning: Tuning = 'true', withHum = true, playing = true, intro = true;
let base = 1, rate = 1, day = 0, booked = -1, last = 0;                         // `booked`: everything up to this day has been handed to the sound card
let ctx: AudioContext | null = null, out: Desk | null = null, drone: ReturnType<typeof hum> | null = null;

const clock = () => (ctx && ctx.state === 'running' ? ctx.currentTime : performance.now() / 1000);
let source = false;
/** Moves the planets on, and books the notes that fall in the next moment. */
function tick() {
  const live = !!ctx && ctx.state === 'running', now = clock();
  if (live !== source) { source = live; last = now; }
  const dt = Math.max(0, Math.min(2, now - last)); last = now; if (!playing) return;
  day += dt * rate;
  if (!live || !out || intro) return;
  const to = day + rate * (document.hidden ? 1.4 : 0.16);
  scene.voices.forEach((v, i) => {
    // the very first chord is rolled like a hand over strings
    if (booked < 0 && !scene.mute.has(i)) play(out!, v, now + 0.06 + (scene.voices.length - 1 - i) * 0.07, tool);
    for (const d of laps(v.days, Math.max(0, booked), to)) if (!scene.mute.has(i)) play(out!, v, Math.max(now, now + (d - day) / rate), tool);
  });
  booked = to;
}
function sing() { drone?.stop(); drone = null; if (out && withHum && playing && !intro) drone = hum(out, scene.voices[scene.voices.length - 1].hz, system.teff ?? 9000, out.ctx.currentTime); }
function wake() {
  try { if (!ctx) { ctx = new AudioContext(); out = desk(ctx); } void ctx.resume(); } catch { $('#about').textContent = t('fail'); }
}
function choose(s: System) {
  system = s; day = 0; booked = -1; scene.mute.clear(); base = tempo(s); rate = base * 2 ** +$<HTMLInputElement>('#tempo').value;
  scene.set(s, voices(s, tuning)); sing(); draw();
  if (!intro) history.replaceState(null, '', `#${encodeURIComponent(s.name)}`);
}
function begin(s: System) { intro = false; playing = true; document.body.classList.remove('intro'); wake(); choose(s); }

function set(box: string, list: readonly string[], now: string, on: (k: string) => void) {
  $(box).replaceChildren(...list.map((k) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t(k as Key); b.setAttribute('aria-pressed', String(k === now)); b.onclick = () => on(k); return b; }));
}
function draw() {
  document.documentElement.lang = current(); { const [a, b] = heading(), h = document.querySelectorAll('#title span'); h[0].textContent = a; h[1].textContent = b; } document.title = intro ? t('title') : `${star(system.name)} · ${t('title')}`;
  document.querySelectorAll<HTMLElement>('[data-t]').forEach((e) => { e.textContent = t(e.dataset.t as Key); }); document.querySelectorAll<HTMLElement>('[data-ta]').forEach((e) => e.setAttribute('aria-label', t(e.dataset.ta as Key)));
  $('#lang').setAttribute('aria-label', t('lang')); $<HTMLInputElement>('#find').placeholder = t('search'); $('#find').setAttribute('aria-label', t('search'));
  const p = system.planets, links = chain(system), beats = links.filter(Boolean).length, story = `s.${system.name}`;
  $('#name').textContent = star(system.name); $('#meta').textContent = t('row', { n: p.length, d: away(system) });
  $('#about').textContent = has(story) ? t(story) : `${t('auto', { a: span(p[0][1]), b: span(p[p.length - 1][1]) })} ${beats > 1 ? t('chain', { n: beats }) : beats ? t('chain1') : t('loose')}`;
  $('#voices').replaceChildren(...scene.voices.flatMap((v, i) => {
    const li = document.createElement('li'), b = document.createElement('button'), dot = document.createElement('i'), who = document.createElement('span'), n = document.createElement('b'), e = document.createElement('em'), note = document.createElement('span');
    b.type = 'button'; b.style.setProperty('--c', `rgb(${scene.colours[i]})`); n.textContent = world(v.name); e.textContent = span(v.days); who.append(n, e); note.textContent = noteName(v.hz); note.title = `${num(v.hz, 1)} Hz${v.lifted && tuning === 'true' ? `, ${t('lifted', { n: v.lifted })}` : ''}`;
    b.append(dot, who, note); b.setAttribute('aria-pressed', String(!scene.mute.has(i))); b.setAttribute('aria-label', t('voice', { n: world(v.name), p: span(v.days), k: noteName(v.hz) }));
    b.onclick = () => { mute(i); }; b.onpointerenter = () => { scene.hover = i; }; b.onpointerleave = () => { scene.hover = -1; }; li.append(b);
    if (!links[i]) return [li]; const r = document.createElement('li'); r.className = 'beat'; r.textContent = links[i]!.join(':'); return [li, r];
  }));
  set('#tools', TOOLS, tool, (k) => { tool = k as Tool; draw(); }); set('#tunings', TUNINGS, tuning, (k) => { tuning = k as Tuning; const m = new Set(scene.mute); scene.set(system, voices(system, tuning)); scene.mute = m; sing(); draw(); });
  $('#hum').setAttribute('aria-pressed', String(withHum)); $('#same').textContent = t('same', { n: span(rate) });
  document.body.classList.toggle('paused', !playing); $('#play').setAttribute('aria-label', t(playing ? 'pause' : 'play')); layout();
}
const away = (s: System) => (s.pc === 0 ? t('here') : s.pc ? t('ly', { n: num(s.pc * LY) }) : t('far'));
function mute(i: number) { if (scene.mute.has(i)) scene.mute.delete(i); else scene.mute.add(i); [...document.querySelectorAll('#voices button')].forEach((b, k) => b.setAttribute('aria-pressed', String(!scene.mute.has(k)))); }
function layout() {
  const w = innerWidth, h = innerHeight, small = w <= 900; document.body.style.setProperty('--deck', `${$('#deck').offsetHeight}px`);
  if (intro) scene.place(small ? 10 : w * 0.38, small ? h * 0.3 : 50, w - (small ? 10 : 40), small ? h * 0.72 : h - 40);
  else if (small) scene.place(12, $('#about').getBoundingClientRect().bottom + 8, w - 12, $('#voices').getBoundingClientRect().top - 6);
  else scene.place(350, 56, w - 300, $('#deck').getBoundingClientRect().top + 18);
}

$('#start').onclick = () => begin(system); $('#lang').onclick = () => { setLang(current() === 'vi' ? 'en' : 'vi'); draw(); };
$('#play').onclick = () => { playing = !playing; if (playing) { wake(); last = clock(); } sing(); draw(); };
$('#hum').onclick = () => { withHum = !withHum; sing(); draw(); };
$('#tempo').oninput = () => { rate = base * 2 ** +$<HTMLInputElement>('#tempo').value; $('#same').textContent = t('same', { n: span(rate) }); };
$('#stage').onpointermove = (e) => { const i = intro ? -1 : scene.pick(e.clientX, e.clientY); scene.hover = i; $('#stage').style.cursor = i < 0 ? '' : 'pointer'; };
$('#stage').onclick = (e) => { const i = intro ? -1 : scene.pick(e.clientX, e.clientY); if (i >= 0) mute(i); };
onkeydown = (e) => { if (e.key === ' ' && !intro && !(e.target as HTMLElement).closest('button,input,dialog')) { e.preventDefault(); $('#play').click(); } };

/* ---------- the file: the same notes, rendered faster than real time ---------- */
$('#save').onclick = async () => {
  const b = $<HTMLButtonElement>('#save'), secs = 60, r = 44100; b.disabled = true; b.textContent = t('saving');
  try {
    const off = new OfflineAudioContext(2, secs * r, r), d = desk(off); d.out.gain.setValueAtTime(LEVEL, secs - 5); d.out.gain.linearRampToValueAtTime(0, secs);
    scene.voices.forEach((v, i) => { if (scene.mute.has(i)) return; play(d, v, 0.06 + (scene.voices.length - 1 - i) * 0.07, tool); for (const x of laps(v.days, 0, rate * (secs - 1))) play(d, v, x / rate, tool); });
    if (withHum) hum(d, scene.voices[scene.voices.length - 1].hz, system.teff ?? 9000, 0);
    const buf = await off.startRendering(), a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([wav(buf.getChannelData(0), buf.getChannelData(1), r)], { type: 'audio/wav' })); a.download = `${star(system.name).replace(/\s+/g, '-')}.wav`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  } finally { b.disabled = false; b.textContent = t('save'); }
};

/* ---------- choosing ---------- */
const dialog = $<HTMLDialogElement>('#picker'), find = $<HTMLInputElement>('#find'), NS = 'http://www.w3.org/2000/svg';
function list() {
  const q = find.value.trim().toLowerCase(), first = FIRST.map((n) => named(n)!), rest = all.filter((s) => !first.includes(s)), hits = [...first, ...rest].filter((s) => !q || star(s.name).toLowerCase().includes(q) || s.name.toLowerCase().includes(q));
  $('#list').replaceChildren(...(hits.length ? hits.map((s) => {
    const li = document.createElement('li'), b = document.createElement('button'), text = document.createElement('span'), n = document.createElement('b'), svg = document.createElementNS(NS, 'svg'); b.type = 'button'; n.textContent = star(s.name); text.append(n, document.createElement('br'), t('row', { n: s.planets.length, d: away(s) })); if (s === system) b.setAttribute('aria-current', 'true');
    // a small map: distance from the star on a logarithmic scale, the same for every system
    svg.setAttribute('viewBox', '0 0 120 22'); svg.setAttribute('aria-hidden', 'true'); svg.innerHTML = s.planets.map((p) => `<circle cx="${(6 + 108 * Math.min(1, Math.max(0, (Math.log10(p[1]) + 0.5) / 5.4))).toFixed(1)}" cy="11" r="${Math.min(8, 1.8 + 1.7 * Math.log2(1 + (p[2] ?? 1))).toFixed(1)}" fill="${(p[3] ?? 500) > 700 ? '#ffb27a' : (p[3] ?? 500) > 230 ? '#a9e6c4' : '#8fb8ff'}" fill-opacity=".8"/>`).join('');
    b.append(text, svg); b.onclick = () => { dialog.close(); begin(s); }; li.append(b); return li;
  }) : [Object.assign(document.createElement('p'), { textContent: t('none') })]));
}
const open = () => { find.value = ''; list(); dialog.showModal(); $('#list').scrollTop = 0; };
$('#other').onclick = open; $('#name').onclick = open; find.oninput = list; find.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); $('#list button')?.click(); } };
$('#lucky').onclick = () => { dialog.close(); begin(all[Math.floor(Math.random() * all.length)]); }; $('.x').onclick = () => dialog.close(); dialog.onclick = (e) => { if (e.target === dialog) dialog.close(); };
addEventListener('hashchange', () => { const s = named(decodeURIComponent(location.hash.slice(1))); if (s && s !== system) { if (intro) { system = s; choose(s); } else begin(s); } });

choose(system); addEventListener('resize', layout); void document.fonts.ready.then(layout); last = clock();
setInterval(tick, 40);
(function frame() { tick(); const lag = source ? ((ctx as AudioContext | null)?.outputLatency ?? 0) * rate : 0; scene.draw(Math.max(0, day - lag), rate, performance.now() / 1000, (i) => world(scene.voices[i].name)); requestAnimationFrame(frame); })();
