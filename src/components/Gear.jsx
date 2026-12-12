/** Decorative brass gear. `angle` grows with every key strike, so the gear turns as you play. */
export default function Gear({ teeth = 12, size = 64, angle = 0, reverse = false, className = '' }) {
  const r = 40;
  const toothPaths = Array.from({ length: teeth }, (_, i) => (
    <rect
      key={i}
      x="45"
      y="2"
      width="10"
      height="14"
      rx="2"
      transform={`rotate(${(360 / teeth) * i} 50 50)`}
    />
  ));
  return (
    <svg
      className={`gear ${className}`}
      width={size}
      height={size}
      viewBox="0 0 100 100"
      aria-hidden="true"
      style={{ transform: `rotate(${reverse ? -angle : angle}deg)` }}
    >
      <g className="gear-body">
        {toothPaths}
        <circle cx="50" cy="50" r={r} />
      </g>
      <circle cx="50" cy="50" r="26" className="gear-ring" />
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <circle key={a} cx="50" cy="31" r="5" className="gear-hole" transform={`rotate(${a} 50 50)`} />
      ))}
      <circle cx="50" cy="50" r="7" className="gear-hole" />
    </svg>
  );
}
