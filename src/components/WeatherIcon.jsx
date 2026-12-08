import { describe } from '../lib/weatherCodes';

const CLOUD = 'M18 48h28a11 11 0 0 0 1.5-21.9A15 15 0 0 0 18.6 25 11.5 11.5 0 0 0 18 48z';

const Sun = ({ cx = 32, cy = 32, r = 11 }) => (
  <g className="wi-sun">
    {Array.from({ length: 8 }, (_, i) => {
      const a = (i * Math.PI) / 4;
      return (
        <line
          key={i}
          x1={cx + Math.cos(a) * (r + 4)}
          y1={cy + Math.sin(a) * (r + 4)}
          x2={cx + Math.cos(a) * (r + 9)}
          y2={cy + Math.sin(a) * (r + 9)}
          stroke="#fbbf24"
          strokeWidth="3"
          strokeLinecap="round"
        />
      );
    })}
    <circle cx={cx} cy={cy} r={r} fill="#fcd34d" />
  </g>
);

const Moon = ({ x = 0, y = 0, s = 1 }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M38 10a22 22 0 1 0 18 34A18 18 0 0 1 38 10z" fill="#e2e8f0" />
);

const Cloud = ({ dark = false, y = 0 }) => <path d={CLOUD} transform={`translate(0 ${y})`} fill={dark ? '#94a3b8' : '#f1f5f9'} />;

const Drops = ({ count = 3, light = false }) => (
  <g stroke="#60a5fa" strokeWidth="3" strokeLinecap="round">
    {Array.from({ length: count }, (_, i) => {
      const x = 22 + i * 10;
      return <line key={i} x1={x} y1="53" x2={x - 3} y2={light ? 58 : 61} />;
    })}
  </g>
);

const Flakes = () => (
  <g fill="#ffffff">
    {[22, 32, 42].map((x, i) => (
      <circle key={x} cx={x} cy={i === 1 ? 59 : 55} r="2.6" />
    ))}
  </g>
);

const Bolt = () => <path d="M33 47l-7 10h6l-4 7 10-11h-6l4-6z" fill="#facc15" />;

const Fog = () => (
  <g stroke="#e2e8f0" strokeWidth="3" strokeLinecap="round">
    <line x1="14" y1="52" x2="50" y2="52" />
    <line x1="20" y1="58" x2="44" y2="58" />
  </g>
);

/** Weather picture for a WMO code. Decorative unless a title is given. */
const WeatherIcon = ({ code, kind: forcedKind, isDay = true, size = 48, title }) => {
  const kind = forcedKind || describe(code).kind;
  const small = (
    isDay ? <Sun cx={22} cy={22} r={9} /> : <Moon x={2} y={2} s={0.62} />
  );
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={`wi wi-${kind}`}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {kind === 'clear' && (isDay ? <Sun /> : <Moon x={4} y={4} s={0.9} />)}
      {kind === 'partly' && (
        <>
          {small}
          <Cloud y={4} />
        </>
      )}
      {kind === 'cloudy' && (
        <>
          <Cloud dark y={-6} />
          <Cloud y={2} />
        </>
      )}
      {kind === 'fog' && (
        <>
          <Cloud y={-6} />
          <Fog />
        </>
      )}
      {(kind === 'drizzle' || kind === 'rain') && (
        <>
          <Cloud dark={kind === 'rain'} y={-4} />
          <Drops count={kind === 'rain' ? 3 : 2} light={kind === 'drizzle'} />
        </>
      )}
      {kind === 'snow' && (
        <>
          <Cloud y={-4} />
          <Flakes />
        </>
      )}
      {kind === 'storm' && (
        <>
          <Cloud dark y={-4} />
          <Bolt />
        </>
      )}
    </svg>
  );
};

export default WeatherIcon;
