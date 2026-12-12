import { TEMPERAMENTS } from '../lib/notes.js';
import { VOICES } from '../lib/audio.js';

/** Needle gauge: shows how far the last note is from equal temperament, in cents. */
function CentsGauge({ cents }) {
  const clamped = Math.max(-25, Math.min(25, cents ?? 0));
  const angle = (clamped / 25) * 60;
  return (
    <svg className="gauge" viewBox="0 0 120 70" role="img" aria-label={`Deviation ${cents == null ? 'none' : cents.toFixed(1)} cents`}>
      <path d="M10 62 A50 50 0 0 1 110 62" className="gauge-arc" />
      {[-60, -30, 0, 30, 60].map((a) => (
        <line key={a} x1="60" y1="16" x2="60" y2="22" className="gauge-tick" transform={`rotate(${a} 60 62)`} />
      ))}
      <line x1="60" y1="62" x2="60" y2="20" className="gauge-needle" style={{ transform: `rotate(${angle}deg)` }} />
      <circle cx="60" cy="62" r="5" className="gauge-pivot" />
    </svg>
  );
}

export default function TuningBench({ settings, set, lastNote }) {
  return (
    <section className="panel bench" aria-labelledby="bench-title">
      <h2 id="bench-title">Tuning bench</h2>
      <p className="panel-hint">Adjust the instrument the way a mechanic sets up a machine.</p>

      <div className="bench-grid">
      <div className="bench-col">
      <label className="field">
        <span>Voice</span>
        <select value={settings.voice} onChange={(e) => { set('voice', e.target.value); e.target.blur(); }}>
          {Object.entries(VOICES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </label>

      <label className="field">
        <span>Temperament</span>
        <select value={settings.temperament} onChange={(e) => { set('temperament', e.target.value); e.target.blur(); }}>
          {Object.entries(TEMPERAMENTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </label>
      </div>

      <div className="bench-col">
      <label className="field">
        <span>Reference A4: <output>{settings.a4} Hz</output></span>
        <input type="range" min="415" max="466" step="1" value={settings.a4}
          onChange={(e) => set('a4', Number(e.target.value))} />
      </label>

      <label className="field">
        <span>Volume: <output>{Math.round(settings.volume * 100)}%</output></span>
        <input type="range" min="0" max="1" step="0.05" value={settings.volume}
          onChange={(e) => set('volume', Number(e.target.value))} />
      </label>
      <div className="field-row">
        <label className="check">
          <input type="checkbox" checked={settings.drone} onChange={(e) => set('drone', e.target.checked)} />
          <span>Drone strings (C + G)</span>
        </label>
        <label className="field compact">
          <span>Key labels</span>
          <select value={settings.labels} onChange={(e) => { set('labels', e.target.value); e.target.blur(); }}>
            <option value="keys">Computer keys</option>
            <option value="notes">Note names</option>
            <option value="none">None</option>
          </select>
        </label>
      </div>
      </div>

      <div className="readout" aria-live="polite">
        <CentsGauge cents={lastNote?.cents} />
        <div>
          <div className="readout-note">{lastNote ? lastNote.id : '—'}</div>
          <div className="readout-detail">
            {lastNote
              ? `${lastNote.freq.toFixed(2)} Hz · ${lastNote.cents >= 0 ? '+' : ''}${lastNote.cents.toFixed(1)} cents`
              : 'Play a note to measure it'}
          </div>
        </div>
      </div>
      </div>
    </section>
  );
}
