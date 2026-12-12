# Clavis Mechanica

Lab work No. 2 for Web Application Construction (TSI), variant 8 – piano player app.
Maksims Jakovlevs, ST79271, group 3301BNA.

Live demo: https://maksimsjakovlevs.github.io/Lab-2_Maksims_Jakovlevs_ST79271/

![Screenshot](docs/screenshot-desktop.png)

## About

A two-octave piano (C4–B5) made with React. I made it look like an old medieval keyboard instrument, because I like the Middle Ages and mechanisms. Above the keys there are small wooden jacks that go up when you press a key, like in a harpsichord.

You can play with the mouse, on a touch screen or with the computer keyboard. The sound is made with the Web Audio API, there are no audio files in the project.

What else is in the app:

- 3 voices (organ, psaltery, hurdy-gurdy) and drone strings
- equal or Pythagorean tuning, A4 from 415 to 466 Hz, and a gauge that shows how many cents a note is off
- "Bard's Trial" – a memory game, you repeat a melody and it gets one note longer every round
- recording and playback of a melody
- a metronome with 2, 3 or 4 beats

Settings, the best game result and the recording are saved in localStorage.

## Keys

Lower octave: `Z X C V B N M` (white), `S D G H J` (black)
Upper octave: `Q W E R T Y U` (white), `2 3 5 6 7` (black)

The app uses `KeyboardEvent.code`, so it also works with a Russian or Latvian keyboard layout.

## Running

You need Node.js 20 or newer.

```
npm install
npm run dev
```

Other commands: `npm test` (20 tests), `npm run build`, `npm run preview`.

## Deploy

After every push to `main`, GitHub Actions runs the tests, builds the project and puts it on GitHub Pages (`.github/workflows/deploy.yml`).

## Sources
