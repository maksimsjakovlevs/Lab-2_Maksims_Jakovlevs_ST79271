// Helpers for recording a melody as timed note events and playing it back.

/** Builds an event relative to the moment the recording started. */
export function makeEvent(type, noteId, now, startedAt) {
  return { type, noteId, t: Math.max(0, Math.round(now - startedAt)) };
}

/**
 * Cleans a finished recording: sorts it by time, closes any note that was still held
 * when recording stopped, and returns the total length in milliseconds.
 */
export function finishRecording(events, stoppedAt) {
  const sorted = [...events].sort((a, b) => a.t - b.t);
  const held = new Set();
  for (const e of sorted) {
    if (e.type === 'on') held.add(e.noteId);
    else held.delete(e.noteId);
  }
  const end = Math.max(stoppedAt, sorted.length ? sorted[sorted.length - 1].t : 0);
  for (const noteId of held) sorted.push({ type: 'off', noteId, t: end });
  return { events: sorted, duration: end, notes: sorted.filter((e) => e.type === 'on').length };
}

export function serialise(recording) {
  return JSON.stringify(recording);
}

/** Returns null instead of throwing when stored data is missing or damaged. */
export function deserialise(text) {
  try {
    const data = JSON.parse(text);
    if (!data || !Array.isArray(data.events)) return null;
    const valid = data.events.every(
      (e) => (e.type === 'on' || e.type === 'off') && typeof e.noteId === 'string' && Number.isFinite(e.t),
    );
    return valid ? data : null;
  } catch {
    return null;
  }
}

export function formatDuration(ms) {
  const s = ms / 1000;
  return `${s.toFixed(1)} s`;
}
