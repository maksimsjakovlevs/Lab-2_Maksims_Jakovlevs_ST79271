// Pure logic for "The Bard's Trial": the app plays a melody, the player repeats it,
// and every correct round adds one more note.

// The trial uses the white keys of the lower octave, so beginners only need Z-M.
export const TRIAL_NOTES = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4'];

export function randomNote(rng = Math.random) {
  return TRIAL_NOTES[Math.floor(rng() * TRIAL_NOTES.length)];
}

export function startTrial(rng = Math.random) {
  return { sequence: [randomNote(rng)], position: 0, level: 1, status: 'listening' };
}

/** Called once the demo melody has finished playing. */
export function beginInput(state) {
  return { ...state, position: 0, status: 'playing' };
}

/**
 * Checks one note from the player.
 * Returns the next state. Status is 'playing' (keep going), 'round-won' or 'failed'.
 */
export function submitNote(state, noteId) {
  if (state.status !== 'playing') return state;
  if (state.sequence[state.position] !== noteId) {
    return { ...state, status: 'failed' };
  }
  const position = state.position + 1;
  if (position === state.sequence.length) {
    return { ...state, position, status: 'round-won' };
  }
  return { ...state, position };
}

/** Extends the melody by one note after a won round. */
export function nextRound(state, rng = Math.random) {
  return {
    sequence: [...state.sequence, randomNote(rng)],
    position: 0,
    level: state.level + 1,
    status: 'listening',
  };
}

/** Number of fully completed rounds, used for the best score. */
export function completedRounds(state) {
  if (state.status === 'round-won') return state.level;
  return state.level - 1;
}

export const RANKS = [
  { min: 0, title: 'Apprentice' },
  { min: 3, title: 'Minstrel' },
  { min: 6, title: 'Troubadour' },
  { min: 10, title: 'Master Bard' },
];

export function rankFor(rounds) {
  return [...RANKS].reverse().find((r) => rounds >= r.min).title;
}
