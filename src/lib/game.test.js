import { describe, it, expect } from 'vitest';
import { startTrial, beginInput, submitNote, nextRound, completedRounds, rankFor, TRIAL_NOTES } from './game.js';

// Deterministic "random" numbers: 0 -> C4, 0.3 -> E4, 0.9 -> B4
const seq = (...values) => { let i = 0; return () => values[i++ % values.length]; };

describe("Bard's Trial", () => {
  it('starts with one note from the lower white keys', () => {
    const s = startTrial(seq(0));
    expect(s.sequence).toEqual(['C4']);
    expect(s.status).toBe('listening');
    expect(TRIAL_NOTES).toContain(s.sequence[0]);
  });

  it('ignores notes while the melody is still being played', () => {
    const s = startTrial(seq(0));
    expect(submitNote(s, 'C4')).toBe(s);
  });

  it('wins a round on the correct melody and grows by one note', () => {
    let s = beginInput(startTrial(seq(0)));
    s = submitNote(s, 'C4');
    expect(s.status).toBe('round-won');
    expect(completedRounds(s)).toBe(1);
    s = nextRound(s, seq(0.3));
    expect(s.sequence).toEqual(['C4', 'E4']);
    expect(s.level).toBe(2);
  });

  it('fails on a wrong note in the middle of the melody', () => {
    let s = { sequence: ['C4', 'E4', 'B4'], position: 0, level: 3, status: 'playing' };
    s = submitNote(s, 'C4');
    expect(s.position).toBe(1);
    s = submitNote(s, 'G4');
    expect(s.status).toBe('failed');
    expect(completedRounds(s)).toBe(2);
  });

  it('gives ranks by completed rounds', () => {
    expect(rankFor(0)).toBe('Apprentice');
    expect(rankFor(4)).toBe('Minstrel');
    expect(rankFor(12)).toBe('Master Bard');
  });
});
