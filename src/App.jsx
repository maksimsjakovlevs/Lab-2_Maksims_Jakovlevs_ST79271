import { useCallback, useEffect, useRef, useState } from 'react';
import Keyboard from './components/Keyboard.jsx';
import Mechanism from './components/Mechanism.jsx';
import Gear from './components/Gear.jsx';
import TuningBench from './components/TuningBench.jsx';
import { BardsTrial, ScribesRoll, Treadle } from './components/Panels.jsx';
import { useComputerKeyboard } from './hooks/useComputerKeyboard.js';
import { usePersistentState } from './hooks/usePersistentState.js';
import { NOTE_BY_ID, frequencyOf, centsBetween } from './lib/notes.js';
import { engine } from './lib/audio.js';
import { startTrial, beginInput, submitNote, nextRound, completedRounds } from './lib/game.js';
import { makeEvent, finishRecording, serialise, deserialise } from './lib/recorder.js';

const DEFAULT_SETTINGS = {
  voice: 'organetto',
  temperament: 'equal',
  a4: 440,
  volume: 0.6,
  drone: false,
  labels: 'keys',
};

export default function App() {
  const [settings, setSettings] = usePersistentState('clavis.settings', DEFAULT_SETTINGS);
  const set = useCallback((key, value) => setSettings((s) => ({ ...s, [key]: value })), [setSettings]);

  const [active, setActive] = useState(() => new Set());
  const [strikes, setStrikes] = useState(0);
  const [lastNote, setLastNote] = useState(null);

  // Bard's Trial
  const [trial, setTrial] = useState(null);
  const [best, setBest] = usePersistentState('clavis.bestTrial', 0);
  const [hinted, setHinted] = useState(null);
  const timers = useRef([]);

  // Scribe's roll
  const [rollMode, setRollMode] = useState('idle');
  const [storedRoll, setStoredRoll] = usePersistentState('clavis.recording', null);
  const recording = storedRoll ? deserialise(serialise(storedRoll)) : null;
  const rollEvents = useRef([]);
  const rollStart = useRef(0);
  const [liveCount, setLiveCount] = useState(0);

  // Treadle metronome
  const [treadleOn, setTreadleOn] = useState(false);
  const [bpm, setBpm] = usePersistentState('clavis.bpm', 90);
  const [meter, setMeter] = usePersistentState('clavis.meter', 3);
  const [beat, setBeat] = useState(0);

  // Keep the engine in step with the settings.
  useEffect(() => { engine.setVolume(settings.volume); }, [settings.volume]);
  useEffect(() => { engine.setDrone(settings.drone); }, [settings.drone]);
  useEffect(() => () => { engine.allOff(); engine.setDrone(false); }, []);

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  useEffect(() => clearTimers, []);

  /** Sounds a note and animates the key, jack and gears. `source` tells who pressed it. */
  const soundOn = useCallback((id, source = 'player') => {
    const note = NOTE_BY_ID[id];
    const freq = frequencyOf(note.midi, settings.temperament, settings.a4);
    engine.noteOn(id, freq, settings.voice);
    setActive((prev) => new Set(prev).add(id));
    setStrikes((n) => n + 1);
    setLastNote({ id, freq, cents: centsBetween(frequencyOf(note.midi, 'equal', settings.a4), freq) });
    if (source === 'player' && rollMode === 'recording') {
      rollEvents.current.push(makeEvent('on', id, performance.now(), rollStart.current));
      setLiveCount((c) => c + 1);
    }
  }, [settings.temperament, settings.a4, settings.voice, rollMode]);

  const soundOff = useCallback((id, source = 'player') => {
    engine.noteOff(id);
    setActive((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    if (source === 'player' && rollMode === 'recording') {
      rollEvents.current.push(makeEvent('off', id, performance.now(), rollStart.current));
    }
  }, [rollMode]);

  /** Plays a list of notes with highlights, then calls `done`. Used by the trial demo. */
  const playMelody = useCallback((ids, done) => {
    clearTimers();
    const step = 620;
    ids.forEach((id, i) => {
      timers.current.push(setTimeout(() => { setHinted(id); soundOn(id, 'demo'); }, 500 + i * step));
      timers.current.push(setTimeout(() => { setHinted(null); soundOff(id, 'demo'); }, 500 + i * step + 420));
    });
    timers.current.push(setTimeout(done, 500 + ids.length * step));
  }, [soundOn, soundOff]);

  const runRound = useCallback((state) => {
    setTrial(state);
    playMelody(state.sequence, () => setTrial((t) => (t ? beginInput(t) : t)));
  }, [playMelody]);

  const handleDown = useCallback((id) => {
    if (trial && trial.status === 'listening') return; // keys are locked while the bard sings
    soundOn(id);
    if (trial && trial.status === 'playing') {
      const next = submitNote(trial, id);
      setTrial(next);
      if (next.status === 'round-won') {
        setBest((b) => Math.max(b, completedRounds(next)));
        timers.current.push(setTimeout(() => runRound(nextRound(next)), 1200));
      } else if (next.status === 'failed') {
        setBest((b) => Math.max(b, completedRounds(next)));
      }
    }
  }, [trial, soundOn, runRound, setBest]);

  const handleUp = useCallback((id) => soundOff(id), [soundOff]);

  useComputerKeyboard(handleDown, handleUp);

  // ----- Trial controls
  const startGame = () => {
    if (rollMode !== 'idle') stopRoll();
    runRound(startTrial());
  };
  const stopGame = () => {
    clearTimers();
    setHinted(null);
    engine.allOff();
    setActive(new Set());
    setTrial(null);
  };

  // ----- Scribe's roll controls
  const startRecording = () => {
    rollEvents.current = [];
    rollStart.current = performance.now();
    setLiveCount(0);
    setRollMode('recording');
  };
  const stopRoll = () => {
    if (rollMode === 'recording') {
      const done = finishRecording(rollEvents.current, performance.now() - rollStart.current);
      if (done.notes > 0) setStoredRoll(done);
    }
    clearTimers();
    engine.allOff();
    setActive(new Set());
    setRollMode('idle');
  };
  const playRecording = () => {
    if (!recording) return;
    clearTimers();
    setRollMode('playing');
    for (const e of recording.events) {
      timers.current.push(setTimeout(() => (e.type === 'on' ? soundOn(e.noteId, 'roll') : soundOff(e.noteId, 'roll')), e.t));
    }
    timers.current.push(setTimeout(() => setRollMode('idle'), recording.duration + 400));
  };

  // ----- Treadle metronome
  useEffect(() => {
    if (!treadleOn) return undefined;
    let count = 0;
    const tick = () => {
      engine.tick(count % meter === 0);
      setBeat(count);
      count += 1;
    };
    tick();
    const id = setInterval(tick, 60000 / bpm);
    return () => clearInterval(id);
  }, [treadleOn, bpm, meter]);

  const locked = trial?.status === 'listening' || rollMode === 'playing';

  return (
    <div className="app">
      <header className="masthead">
        <Gear teeth={14} size={72} angle={strikes * 18} className="gear-left" />
        <div className="title-block">
          <p className="eyebrow">From the workshop of Maksims Jakovlevs</p>
          <h1>Clavis Mechanica</h1>
          <p className="subtitle">A mechanical keyboard of the Middle Ages, rebuilt with React hooks</p>
        </div>
        <Gear teeth={10} size={56} angle={strikes * 25.2} reverse className="gear-right" />
      </header>

      <main>
        <section className={`instrument${locked ? ' locked' : ''}`} aria-label="Instrument">
          <div className="case-top">
            <span className="plaque">C4 – B5 · {settings.temperament === 'pythagorean' ? 'Pythagorean' : 'Equal'} · A4 = {settings.a4} Hz</span>
            <span className={`wheel${settings.drone ? ' spinning' : ''}`} title="Hurdy-gurdy wheel" aria-hidden="true">
              <Gear teeth={16} size={34} />
            </span>
          </div>
          <Mechanism active={active} />
          <Keyboard
            active={active}
            hinted={hinted}
            onDown={handleDown}
            onUp={handleUp}
            labels={settings.labels}
            disabled={locked}
          />
          <p className="howto">
            Click or touch the keys, or play with your computer keyboard:
            <kbd>Z</kbd>–<kbd>M</kbd> and <kbd>S</kbd> <kbd>D</kbd> <kbd>G</kbd> <kbd>H</kbd> <kbd>J</kbd> for the lower octave,
            <kbd>Q</kbd>–<kbd>U</kbd> and <kbd>2</kbd> <kbd>3</kbd> <kbd>5</kbd> <kbd>6</kbd> <kbd>7</kbd> for the upper one.
          </p>
        </section>

        <TuningBench settings={settings} set={set} lastNote={lastNote} />
        <div className="panels">
          <BardsTrial trial={trial} best={best} onStart={startGame} onStop={stopGame} />
          <ScribesRoll
            mode={rollMode}
            recording={recording}
            liveCount={liveCount}
            onRecord={() => { if (trial) stopGame(); startRecording(); }}
            onStop={stopRoll}
            onPlay={playRecording}
            onClear={() => setStoredRoll(null)}
          />
          <Treadle
            on={treadleOn}
            bpm={bpm}
            meter={meter}
            beat={beat}
            onToggle={() => setTreadleOn((v) => !v)}
            onBpm={setBpm}
            onMeter={setMeter}
          />
        </div>
      </main>

      <footer className="colophon">
        <span>Strikes this session: <strong data-testid="strikes">{strikes}</strong></span>
        <span>Laboratory Work No. 2 · Variant 8 · Maksims Jakovlevs, ST79271</span>
      </footer>
    </div>
  );
}
