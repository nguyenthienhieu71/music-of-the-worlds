# Music of the Worlds

Listen to 350 real planetary systems. Every time a planet completes an orbit, it plucks a note.

**[Open it and turn your sound on](https://nguyenthienhieu71.github.io/music-of-the-worlds/)** · English and Vietnamese

![The seven planets of TRAPPIST-1, their orbits shaking like strings](docs/1.jpg)

## Where to start

- **TRAPPIST-1**: seven planets locked in rhythm, in a chain of 8:5, 5:3, 3:2, 3:2, 4:3, 3:2.
- **HD 110067**: six planets in almost perfect step.
- **Kepler-223**: four planets that form a chord.
- **The Solar System**: Neptune plays one note every 165 years.

Change the instrument, change the tempo, click a planet to mute it, or download 60 seconds as a WAV file.

## From orbit to note

An orbital period is a frequency, only far too low to hear. TRAPPIST-1 b goes round once every 1.51 days. Raise that frequency by 27 octaves and you get 1,028 Hz, close to the note C6. The whole system is raised by the same number of octaves, so the ratios between notes are exactly the ratios between periods. A planet that is still too low is raised a few octaves more. Choose **On a scale** if you prefer pleasant to exact.

| File | What it does |
|---|---|
| `src/music.ts` | Rhythm, pitch, finding resonances, writing WAV files |
| `src/string.ts`, `src/sound.ts` | Zither (Karplus–Strong), bells and breath, with no recorded samples |
| `src/scene.ts` | Draws the orbits and the score |
| `src/music.test.ts` | Checks the published resonance chains, and that the strings are never more than 3 cents out of tune |

## What is not real

- All the planets start from the same line. Real ones are not lined up like that.
- A ratio such as 3:2 here means the periods are close to it. Whether it is a true resonance needs a closer study of the orbits.
- The gaps between orbits are compressed to fit the screen.
- I chose the instruments and the hum of the star. There is no sound in a vacuum.

## Run it locally

```bash
npm install
npm run dev      # opens at http://localhost:5173
npm test
npm run build    # writes static files to dist
```

You need Node 22.18 or newer. Every push to `main` runs the tests on GitHub Actions, builds, and deploys to GitHub Pages.

To refresh the data: `node tools/build-systems.mjs path/to/exoplanets.csv`, using the CSV file from my [exoplanet project](https://github.com/nguyenthienhieu71/kham-pha-ngoai-hanh-tinh).

## Data

- [NASA Exoplanet Archive](https://exoplanetarchive.ipac.caltech.edu/), Planetary Systems Composite Parameters table, downloaded on 20 December 2026. The archive is operated by Caltech, under contract with NASA under the Exoplanet Exploration Program.
- The Solar System follows the NASA Planetary Fact Sheet.

Fonts: Anybody and Be Vietnam Pro, under the SIL Open Font License. Code: [MIT](LICENSE).
