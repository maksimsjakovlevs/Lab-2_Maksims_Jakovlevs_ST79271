// Note tables, keyboard mapping and tuning maths for Clavis Mechanica.

export const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

// Keys are matched by KeyboardEvent.code (physical position), so the piano works
// the same way with English, Latvian or Russian keyboard layouts.
// Lower octave: bottom letter row (Z-M) for white keys, home row for black keys.
// Upper octave: top letter row (Q-U) for white keys, digit row for black keys.
const KEY_CODES = [
  'KeyZ', 'KeyS', 'KeyX', 'KeyD', 'KeyC', 'KeyV', 'KeyG', 'KeyB', 'KeyH', 'KeyN', 'KeyJ', 'KeyM',
  'KeyQ', 'Digit2', 'KeyW', 'Digit3', 'KeyE', 'KeyR', 'Digit5', 'KeyT', 'Digit6', 'KeyY', 'Digit7', 'KeyU',
];

export const FIRST_MIDI = 60; // C4

function codeToLabel(code) {
  return code.replace('Key', '').replace('Digit', '');
}

/** All 24 playable notes, C4 to B5. */
export const NOTES = KEY_CODES.map((code, i) => {
  const midi = FIRST_MIDI + i;
  const name = NOTE_NAMES[midi % 12];
  const octave = Math.floor(midi / 12) - 1;
  return {
    id: `${name}${octave}`,
    name,
    octave,
    midi,
    isBlack: name.includes('#'),
    code,
    keyLabel: codeToLabel(code),
  };
});

export const NOTE_BY_ID = Object.fromEntries(NOTES.map((n) => [n.id, n]));
export const NOTE_BY_CODE = Object.fromEntries(NOTES.map((n) => [n.code, n]));

export function noteForKeyCode(code) {
  return NOTE_BY_CODE[code] ?? null;
}

// Pythagorean ratios inside one octave, measured from C. The chain of pure 3:2 fifths
// runs from Eb to G#, so the "wolf" fifth sits between G# and Eb, as on many medieval organs.
const PYTHAGOREAN_RATIOS = [
  1, 2187 / 2048, 9 / 8, 32 / 27, 81 / 64, 4 / 3, 729 / 512, 3 / 2, 6561 / 4096, 27 / 16, 16 / 9, 243 / 128,
];

export const TEMPERAMENTS = {
  equal: 'Equal temperament',
  pythagorean: 'Pythagorean (medieval)',
};

/**
 * Frequency in hertz for a MIDI note.
 * Both temperaments give exactly `a4` for A4, so switching tuning never shifts the reference pitch.
 */
export function frequencyOf(midi, temperament = 'equal', a4 = 440) {
  if (temperament === 'pythagorean') {
    const c4 = a4 / PYTHAGOREAN_RATIOS[9];
    const pitchClass = ((midi % 12) + 12) % 12;
    const octaveShift = Math.floor((midi - 60) / 12);
    return c4 * PYTHAGOREAN_RATIOS[pitchClass] * 2 ** octaveShift;
  }
  return a4 * 2 ** ((midi - 69) / 12);
}

/** Difference between two frequencies in cents (1/100 of an equal semitone). */
export function centsBetween(f1, f2) {
  return 1200 * Math.log2(f2 / f1);
}
