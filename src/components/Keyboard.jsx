import { useRef } from 'react';
import { NOTES } from '../lib/notes.js';

const WHITE = NOTES.filter((n) => !n.isBlack);
const WHITE_COUNT = WHITE.length; // 14

// Position of every key, in percent of the keyboard width.
export const KEY_LAYOUT = (() => {
  let whiteIndex = 0;
  return NOTES.map((n) => {
    if (n.isBlack) {
      const center = (whiteIndex / WHITE_COUNT) * 100;
      return { ...n, center, width: 0.62 * (100 / WHITE_COUNT) };
    }
    const left = (whiteIndex / WHITE_COUNT) * 100;
    whiteIndex += 1;
    return { ...n, center: left + 50 / WHITE_COUNT, width: 100 / WHITE_COUNT };
  });
})();

function label(note, mode) {
  if (mode === 'notes') return note.name.replace('#', '♯');
  if (mode === 'keys') return note.keyLabel;
  return '';
}

/**
 * Two-octave keyboard. Pointer events cover mouse, pen and touch; sliding a held
 * pointer across keys plays a glissando.
 */
export default function Keyboard({ active, hinted, onDown, onUp, labels, disabled }) {
  const pointerDown = useRef(false);
  const current = useRef(null);

  const press = (id) => {
    if (disabled) return;
    if (current.current && current.current !== id) onUp(current.current);
    current.current = id;
    onDown(id);
  };
  const release = () => {
    if (current.current) onUp(current.current);
    current.current = null;
  };

  return (
    <div
      className="keyboard"
      role="group"
      aria-label="Keyboard, two octaves from C4 to B5"
      onPointerUp={() => { pointerDown.current = false; release(); }}
      onPointerLeave={() => { pointerDown.current = false; release(); }}
      onPointerCancel={() => { pointerDown.current = false; release(); }}
    >
      {KEY_LAYOUT.map((k) => {
        const isActive = active.has(k.id);
        const isHinted = hinted === k.id;
        const style = { left: `${k.center - k.width / 2}%`, width: `${k.width}%` };
        return (
          <button
            type="button"
            key={k.id}
            data-note={k.id}
            aria-label={`${k.id} (key ${k.keyLabel})`}
            aria-pressed={isActive}
            className={`key ${k.isBlack ? 'black' : 'white'}${isActive ? ' active' : ''}${isHinted ? ' hinted' : ''}`}
            style={style}
            onPointerDown={(e) => {
              e.preventDefault();
              e.currentTarget.releasePointerCapture?.(e.pointerId);
              pointerDown.current = true;
              press(k.id);
            }}
            onPointerEnter={() => { if (pointerDown.current) press(k.id); }}
            onKeyDown={(e) => {
              if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); e.stopPropagation(); press(k.id); }
            }}
            onKeyUp={(e) => {
              if (e.key === 'Enter' || e.key === ' ') { e.stopPropagation(); release(); }
            }}
          >
            <span className="key-label">{label(k, labels)}</span>
            {isActive && <span className="spark" aria-hidden="true">♪</span>}
          </button>
        );
      })}
    </div>
  );
}
