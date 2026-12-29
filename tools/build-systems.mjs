// Turns the NASA Exoplanet Archive table (PSCompPars, as CSV) into src/systems.json:
//   node tools/build-systems.mjs path/to/exoplanets.csv
import { readFileSync, writeFileSync } from 'node:fs';
const rows = readFileSync(process.argv[2], 'utf8').split(/\r?\n/).filter((l) => l && !l.startsWith('#')).map((l) => [...l.matchAll(/("([^"]*)"|[^,]*)(,|$)/g)].map((m) => m[2] ?? m[1]));
const head = rows.shift(), at = (r, k) => r[head.indexOf(k)], n = (v, d) => (v === '' || v == null ? null : +(+v).toPrecision(d));
const by = new Map();
for (const r of rows) {
  const P = n(at(r, 'pl_orbper'), 8), host = at(r, 'hostname'); if (!P) continue;
  if (!by.has(host)) by.set(host, { name: host === 'KOI-351' ? 'Kepler-90' : host, pc: n(at(r, 'sy_dist'), 4), teff: n(at(r, 'st_teff'), 4), planets: [] });
  by.get(host).planets.push([at(r, 'pl_name').trim().split(' ').pop(), P, n(at(r, 'pl_rade'), 3), n(at(r, 'pl_eqt'), 3)]);
}
const all = [...by.values()].filter((s) => s.planets.length >= 3);
for (const s of all) s.planets.sort((a, b) => a[1] - b[1]);
all.sort((a, b) => b.planets.length - a.planets.length || (a.pc ?? 1e9) - (b.pc ?? 1e9));
// our own, from the JPL planetary fact sheets
all.unshift({ name: 'Sun', pc: 0, teff: 5772, planets: [['Mercury', 87.969, 0.383, 440], ['Venus', 224.701, 0.949, 737], ['Earth', 365.256, 1, 288], ['Mars', 686.98, 0.532, 210], ['Jupiter', 4332.59, 11.2, 165], ['Saturn', 10759.2, 9.45, 134], ['Uranus', 30688.5, 4.01, 76], ['Neptune', 60182, 3.88, 72]] });
writeFileSync(new URL('../src/systems.json', import.meta.url), `[\n${all.map((s) => JSON.stringify(s)).join(',\n')}\n]\n`);
console.log(all.length, 'systems,', all.reduce((k, s) => k + s.planets.length, 0), 'planets');
