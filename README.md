# Clavis Mechanica

A medieval mechanical keyboard built with **React** and the **Web Audio API**.
Laboratory Work No. 2, Variant 8 (Piano player application) for *Web Application Construction*.

**Student:** Maksims Jakovlevs, ST79271, group 3301BNA

![Clavis Mechanica on a desktop screen](docs/screenshot-desktop.png)

## Features

- **Two-octave keyboard (C4–B5).** Play with the mouse, touch, or the computer keyboard.
  Keys are matched by their physical position (`KeyboardEvent.code`), so the layout works the same
  with English, Latvian or Russian keyboard settings.
- **Visible mechanism.** Each key lifts a wooden jack that plucks a string, and the brass gears in the header turn with every strike.
- **Tuning bench.** Three generated voices (organetto, psaltery, hurdy-gurdy), equal or Pythagorean temperament,
  an adjustable A4 reference (415–466 Hz), drone strings and a needle gauge that shows the deviation of every note in cents.
- **The Bard's Trial.** A memory game: listen to a melody and repeat it. Each round adds one note; the best result is saved.
- **Scribe's roll.** Record a tune, see it drawn as a piano roll, play it back, and keep it after a reload.
- **Treadle metronome.** Ticks in 2, 3 or 4 beats, with a needle bar that moves like an old treadle sewing machine.
- Settings, best score and the recording are stored in `localStorage`.

All sounds are synthesised in the browser; the project contains no audio files.

| Keys | Notes |
| --- | --- |
| `Z X C V B N M` | C4 D4 E4 F4 G4 A4 B4 (white keys) |
| `S D G H J` | C#4 D#4 F#4 G#4 A#4 (black keys) |
| `Q W E R T Y U` | C5 D5 E5 F5 G5 A5 B5 (white keys) |
| `2 3 5 6 7` | C#5 D#5 F#5 G#5 A#5 (black keys) |

## Running locally

You need [Node.js](https://nodejs.org/) 20 or newer.

```bash
npm install
npm run dev        # development server at http://localhost:5173
npm test           # 20 automated tests (Vitest + Testing Library)
npm run build      # production build in dist/
npm run preview    # serve the build at http://localhost:4173
```

## Project structure

```
src/
  App.jsx                    state, game flow, recorder and metronome
  components/
    Keyboard.jsx             24 keys with pointer, touch and keyboard input
    Mechanism.jsx            SVG jacks and string above the keys
    Gear.jsx                 brass gear that turns with each strike
    TuningBench.jsx          voice, temperament, A4, volume, cents gauge
    Panels.jsx               Bard's Trial, Scribe's roll, Treadle metronome
  hooks/
    useComputerKeyboard.js   keydown/keyup listeners
    usePersistentState.js    useState saved in localStorage
  lib/
    notes.js                 note table and tuning maths
    audio.js                 Web Audio synthesiser
    game.js                  pure logic of the Bard's Trial
    recorder.js              recording helpers
```

## Deployment

The workflow in `.github/workflows/deploy.yml` tests and builds the app and publishes it to GitHub Pages
on every push to `main` (enable it under *Settings → Pages → Source: GitHub Actions*).

## Credits

The idea of driving a piano with React hooks follows the tutorial suggested in the assignment:
Ganesh Mani, *Building a Piano with React Hooks*, dev.to. The tuning, sound engine, mechanism, game and recorder were written for this project.
Fonts: Cinzel and EB Garamond (SIL Open Font License), installed through Fontsource.
