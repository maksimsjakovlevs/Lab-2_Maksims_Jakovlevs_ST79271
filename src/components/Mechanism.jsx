import { KEY_LAYOUT } from './Keyboard.jsx';

/**
 * The visible action above the keys. Each key lifts a wooden jack with a quill plectrum
 * that plucks the string, as in a harpsichord or a medieval clavicytherium.
 */
export default function Mechanism({ active }) {
  const anyActive = active.size > 0;
  return (
    <svg className="mechanism" viewBox="0 0 1400 120" preserveAspectRatio="none" aria-hidden="true">
      <rect x="0" y="0" width="1400" height="120" className="mech-back" />
      <line x1="0" y1="34" x2="1400" y2="34" className={`mech-string${anyActive ? ' vibrating' : ''}`} />
      <line x1="0" y1="112" x2="1400" y2="112" className="mech-rail" />
      {KEY_LAYOUT.map((k) => {
        const x = k.center * 14;
        const on = active.has(k.id);
        return (
          <g key={k.id} className={`jack${on ? ' up' : ''}${k.isBlack ? ' jack-black' : ''}`} transform={`translate(${x} 0)`}>
            <g className="jack-body">
              <rect x="-6" y="44" width="12" height="66" rx="2" />
              <path d="M6 50 L18 46 L6 56 Z" className="plectrum" />
              <rect x="-7" y="44" width="14" height="6" className="damper" />
            </g>
          </g>
        );
      })}
    </svg>
  );
}
