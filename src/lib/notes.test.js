import { describe, it, expect } from 'vitest';
import { NOTES, frequencyOf, centsBetween, noteForKeyCode } from './notes.js';

describe('note table', () => {
  it('has two octaves from C4 to B5 with 14 white and 10 black keys', () => {
    expect(NOTES).toHaveLength(24);
    expect(NOTES[0].id).toBe('C4');
    expect(NOTES[23].id).toBe('B5');
    expect(NOTES.filter((n) => !n.isBlack)).toHaveLength(14);
  });

  it('maps physical key codes, so the layout language does not matter', () => {
    expect(noteForKeyCode('KeyZ').id).toBe('C4');
    expect(noteForKeyCode('KeyS').id).toBe('C#4');
    expect(noteForKeyCode('KeyQ').id).toBe('C5');
    expect(noteForKeyCode('KeyU').id).toBe('B5');
    expect(noteForKeyCode('KeyP')).toBeNull();
  });
});

describe('frequencies', () => {
  it('gives standard equal-temperament values', () => {
    expect(frequencyOf(69)).toBeCloseTo(440, 5);
    expect(frequencyOf(60)).toBeCloseTo(261.63, 2);
    expect(frequencyOf(83)).toBeCloseTo(987.77, 2);
  });

  it('keeps A4 at the reference pitch in both temperaments', () => {
    expect(frequencyOf(69, 'pythagorean', 440)).toBeCloseTo(440, 6);
    expect(frequencyOf(69, 'pythagorean', 415)).toBeCloseTo(415, 6);
  });

  it('makes Pythagorean fifths pure (3:2) and the major third C-E about 8 cents wide', () => {
    const c4 = frequencyOf(60, 'pythagorean');
    expect(frequencyOf(67, 'pythagorean') / c4).toBeCloseTo(1.5, 10);
    const third = centsBetween(c4, frequencyOf(64, 'pythagorean'));
    expect(third).toBeCloseTo(407.82, 1); // equal third = 400 cents
  });

  it('doubles the frequency every octave', () => {
    for (const t of ['equal', 'pythagorean']) {
      expect(frequencyOf(74, t) / frequencyOf(62, t)).toBeCloseTo(2, 10);
    }
  });
});
