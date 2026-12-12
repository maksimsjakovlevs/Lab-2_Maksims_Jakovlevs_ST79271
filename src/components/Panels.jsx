import { rankFor } from '../lib/game.js';
import { formatDuration } from '../lib/recorder.js';
import { NOTE_BY_ID } from '../lib/notes.js';

/** Small piano-roll drawing of a recorded tune: time runs left to right, pitch bottom to top. */
function PianoRoll({ recording, playing }) {
  const bars = [];
  const open = {};
  for (const e of recording.events) {
    if (e.type === 'on') open[e.noteId] = e.t;
    else if (open[e.noteId] !== undefined) {
      bars.push({ noteId: e.noteId, start: open[e.noteId], end: e.t });
      delete open[e.noteId];
    }
  }
  const total = Math.max(recording.duration, 1);
  // Fit the vertical scale to the notes that were actually played.
  const pitches = bars.map((b) => NOTE_BY_ID[b.noteId].midi);
  const low = Math.min(...pitches) - 1;
  const high = Math.max(...pitches) + 1;
  const rowH = 88 / Math.max(high - low, 1);
  return (
    <svg className="piano-roll" viewBox="0 0 300 96" preserveAspectRatio="none" aria-label="Recorded tune">
      {Array.from({ length: high - low + 1 }, (_, i) => (
        <line key={i} x1="0" x2="300" y1={4 + i * rowH} y2={4 + i * rowH} className="pr-line" />
      ))}
      {bars.map((b, i) => {
        const row = high - NOTE_BY_ID[b.noteId].midi;
        return (
          <rect key={i} className="pr-note" x={(b.start / total) * 300} y={4 + row * rowH - Math.min(rowH * 0.8, 9) / 2}
            width={Math.max(3, ((b.end - b.start) / total) * 300)} height={Math.min(rowH * 0.8, 9)} rx="2" />
        );
      })}
      {playing && <line className="pr-head" x1="0" x2="0" y1="0" y2="96" style={{ animationDuration: `${total}ms` }} />}
    </svg>
  );
}

const TRIAL_MESSAGES = {
  idle: 'Listen to the melody, then repeat it on the white keys Z–M. Each round adds one note.',
  listening: 'Listen closely…',
  playing: 'Your turn: repeat the melody.',
  'round-won': 'Well played! The next verse is longer.',
  failed: 'A wrong note! The audience boos.',
};

export function BardsTrial({ trial, best, onStart, onStop }) {
  const status = trial?.status ?? 'idle';
  const rounds = trial ? (status === 'round-won' ? trial.level : trial.level - 1) : 0;
  return (
    <section className="panel" aria-labelledby="trial-title">
      <h2 id="trial-title">The Bard’s Trial</h2>
      <p className={`trial-message status-${status}`} aria-live="assertive">{TRIAL_MESSAGES[status]}</p>
      <ol className="ribbon" aria-label="Melody progress">
        {(trial?.sequence ?? Array(4).fill(null)).map((n, i) => {
          let cls = 'pending';
          if (trial && i < trial.position) cls = 'done';
          if (trial && status === 'failed' && i === trial.position) cls = 'miss';
          if (trial && status === 'round-won') cls = 'done';
          return <li key={i} className={`ribbon-note ${trial ? cls : 'empty'}`}>{trial && (cls === 'done') ? n.replace(/\d/, '') : '♪'}</li>;
        })}
      </ol>
      <dl className="stats">
        <div><dt>Verse</dt><dd>{trial ? trial.level : '—'}</dd></div>
        <div><dt>Progress</dt><dd>{trial ? `${trial.position}/${trial.sequence.length}` : '—'}</dd></div>
        <div><dt>Best</dt><dd>{best}</dd></div>
        <div><dt>Rank</dt><dd>{rankFor(Math.max(best, rounds))}</dd></div>
      </dl>
      <div className="buttons">
        {!trial || status === 'failed'
          ? <button type="button" className="btn primary" onClick={onStart}>{trial ? 'Try again' : 'Begin the trial'}</button>
          : <button type="button" className="btn" onClick={onStop}>Leave the trial</button>}
      </div>
    </section>
  );
}

export function ScribesRoll({ mode, recording, onRecord, onStop, onPlay, onClear, liveCount }) {
  return (
    <section className="panel" aria-labelledby="roll-title">
      <h2 id="roll-title">Scribe’s roll</h2>
      <p className="panel-hint">Record a tune, play it back, and keep it after a reload.</p>
      <div className={`roll${mode === 'recording' ? ' writing' : ''}${mode === 'playing' ? ' reading' : ''}`}>
        <span className="roll-dot" aria-hidden="true" />
        <span aria-live="polite">
          {mode === 'recording' && `Recording… ${liveCount} notes`}
          {mode === 'playing' && 'Playing back…'}
          {mode === 'idle' && (recording
            ? `Saved tune: ${recording.notes} notes, ${formatDuration(recording.duration)}`
            : 'The roll is empty.')}
        </span>
      </div>
      <div className="roll-sheet">
        {recording
          ? <PianoRoll recording={recording} playing={mode === 'playing'} />
          : <p className="roll-empty">Your recorded notes will be drawn here.</p>}
      </div>
      <div className="buttons">
        {mode === 'idle' && <button type="button" className="btn primary" onClick={onRecord}>● Record</button>}
        {mode !== 'idle' && <button type="button" className="btn" onClick={onStop}>■ Stop</button>}
        <button type="button" className="btn" onClick={onPlay} disabled={mode !== 'idle' || !recording}>▶ Play</button>
        <button type="button" className="btn ghost" onClick={onClear} disabled={mode !== 'idle' || !recording}>Clear</button>
      </div>
    </section>
  );
}

export function Treadle({ on, bpm, meter, beat, onToggle, onBpm, onMeter }) {
  return (
    <section className="panel" aria-labelledby="treadle-title">
      <h2 id="treadle-title">Treadle metronome</h2>
      <p className="panel-hint">Keeps time like the treadle and needle bar of an old sewing machine.</p>
      <div className="treadle">
        <svg viewBox="0 0 120 90" className="treadle-art" aria-hidden="true">
          <rect x="20" y="8" width="80" height="14" rx="4" className="t-arm" />
          <rect x="84" y="20" width="14" height="22" className="t-head" />
          <g className={`t-needle${on ? ' running' : ''}`} key={beat} style={{ animationDuration: `${60 / bpm}s` }}>
            <rect x="89" y="40" width="4" height="22" />
            <path d="M89 62 L93 62 L91 70 Z" />
          </g>
          <rect x="10" y="74" width="100" height="6" className="t-plate" />
        </svg>
        <div className="treadle-side">
        <div className="beats" aria-label={`Beat ${on ? (beat % meter) + 1 : 0} of ${meter}`}>
          {Array.from({ length: meter }, (_, i) => (
            <span key={i} className={`beat${on && beat % meter === i ? ' lit' : ''}${i === 0 ? ' accent' : ''}`} />
          ))}
        </div>
        <span className="beat-count">{on ? `Beat ${(beat % meter) + 1} of ${meter}` : 'Resting'}</span>
        </div>
      </div>
      <label className="field">
        <span>Tempo: <output>{bpm} BPM</output></span>
        <input type="range" min="40" max="200" step="2" value={bpm} onChange={(e) => onBpm(Number(e.target.value))} />
      </label>
      <label className="field">
          <span>Measure</span>
          <select value={meter} onChange={(e) => { onMeter(Number(e.target.value)); e.target.blur(); }}>
            <option value={3}>3 beats (tempus perfectum)</option>
            <option value={2}>2 beats (tempus imperfectum)</option>
            <option value={4}>4 beats</option>
          </select>
      </label>
      <div className="buttons">
        <button type="button" className={`btn${on ? '' : ' primary'}`} onClick={onToggle}>{on ? 'Stop treadle' : 'Start treadle'}</button>
      </div>
    </section>
  );
}
