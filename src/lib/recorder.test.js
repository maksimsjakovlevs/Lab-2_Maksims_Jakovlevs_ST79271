import { describe, it, expect } from 'vitest';
import { makeEvent, finishRecording, serialise, deserialise } from './recorder.js';

describe('recorder', () => {
  it('stores times relative to the start of the recording', () => {
    expect(makeEvent('on', 'C4', 1250.4, 1000)).toEqual({ type: 'on', noteId: 'C4', t: 250 });
  });

  it('sorts events and closes notes still held at the stop', () => {
    const rec = finishRecording(
      [
        { type: 'on', noteId: 'E4', t: 400 },
        { type: 'on', noteId: 'C4', t: 0 },
        { type: 'off', noteId: 'C4', t: 300 },
      ],
      900,
    );
    expect(rec.events.map((e) => e.t)).toEqual([0, 300, 400, 900]);
    expect(rec.events.at(-1)).toEqual({ type: 'off', noteId: 'E4', t: 900 });
    expect(rec.notes).toBe(2);
    expect(rec.duration).toBe(900);
  });

  it('survives a save and load, and rejects damaged data', () => {
    const rec = finishRecording([{ type: 'on', noteId: 'G4', t: 0 }], 500);
    expect(deserialise(serialise(rec))).toEqual(rec);
    expect(deserialise('{not json')).toBeNull();
    expect(deserialise('{"events":[{"type":"boom"}]}')).toBeNull();
  });
});
