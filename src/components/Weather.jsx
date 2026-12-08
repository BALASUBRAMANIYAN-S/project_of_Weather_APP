import { placeLabel } from '../lib/api';
import { describe } from '../lib/weatherCodes';
import {
  aqiLevel,
  clock,
  compass,
  dayName,
  distance,
  duration,
  hourLabel,
  humidityNote,
  longDate,
  minutesBetween,
  shortDate,
  speed,
  temp,
  uvLevel,
} from '../lib/format';
import WeatherIcon from './WeatherIcon';
import { DropIcon, RefreshIcon } from './Icons';

/* ---------- now ---------- */

export const CurrentCard = ({ data, unit, onRefresh, refreshing }) => {
  const { place, current: c, daily } = data;
  const today = daily[0];
  const { label } = describe(c.code);
  return (
    <section className="card current" aria-labelledby="place-name">
      <div className="current-top">
        <div>
          <h1 id="place-name" className="place">{place.name}</h1>
          {placeLabel(place) && <p className="muted">{placeLabel(place)}</p>}
          <p className="muted small">
            {longDate(c.time)} · {clock(c.time)} local time
          </p>
        </div>
        <button type="button" className="icon-btn" onClick={onRefresh} disabled={refreshing} aria-label="Refresh weather" title="Refresh">
          <RefreshIcon className={refreshing ? 'spin' : ''} />
        </button>
      </div>

      <div className="current-main">
        <WeatherIcon code={c.code} isDay={c.isDay} size={120} />
        <div>
          <p className="big-temp">{temp(c.temp, unit)}</p>
          <p className="condition">{label}</p>
        </div>
      </div>

      <dl className="current-facts">
        <div>
          <dt>Feels like</dt>
          <dd>{temp(c.feelsLike, unit)}</dd>
        </div>
        <div>
          <dt>High / Low</dt>
          <dd>
            {temp(today.max, unit)} / {temp(today.min, unit)}
          </dd>
        </div>
        <div>
          <dt>Rain chance</dt>
          <dd>{today.rainChance}%</dd>
        </div>
      </dl>
    </section>
  );
};

/* ---------- details ---------- */

const Meter = ({ value, tone }) => (
  <div className="meter" aria-hidden="true">
    <span className={`meter-fill tone-${tone || 'neutral'}`} style={{ width: `${Math.max(3, Math.min(100, value))}%` }} />
  </div>
);

const Tile = ({ title, value, note, children }) => (
  <div className="card tile">
    <h3>{title}</h3>
    <p className="tile-value">{value}</p>
    {children}
    {note && <p className="muted small">{note}</p>}
  </div>
);

export const Highlights = ({ data, unit }) => {
  const { current: c, daily, air } = data;
  const today = daily[0];
  const uv = uvLevel(today.uv);
  const aqi = air ? aqiLevel(air.aqi) : null;
  const daylight = minutesBetween(today.sunrise, today.sunset);

  return (
    <section aria-label="Today's details">
      <h2 className="section-title">Today&apos;s details</h2>
      <div className="tiles">
        <Tile title="Air quality" value={aqi ? air.aqi : '–'} note={aqi ? `${aqi.label}${air.pm25 != null ? ` · PM2.5 ${Math.round(air.pm25)} µg/m³` : ''}` : 'Not available here'}>
          {aqi && <Meter value={(air.aqi / 300) * 100} tone={aqi.tone} />}
        </Tile>

        <Tile title="UV index (today's max)" value={Math.round(today.uv)} note={`${uv.label}${today.uv >= 3 ? ' · use sun protection' : ''}`}>
          <Meter value={(today.uv / 11) * 100} tone={uv.tone} />
        </Tile>

        <Tile title="Wind" value={speed(c.wind, unit)} note={`From the ${compass(c.windDirection)} · gusts ${speed(c.gusts, unit)}`}>
          <div className="compass" aria-hidden="true">
            <span className="compass-arrow" style={{ transform: `rotate(${c.windDirection + 180}deg)` }}>
              ↑
            </span>
          </div>
        </Tile>

        <Tile title="Humidity" value={`${c.humidity}%`} note={humidityNote(c.humidity)}>
          <Meter value={c.humidity} />
        </Tile>

        <Tile title="Sunrise & sunset" value={clock(today.sunrise)} note={`Sunset ${clock(today.sunset)} · ${duration(daylight)} of daylight`} />

        <Tile title="Visibility" value={distance(c.visibility, unit)} note={`Pressure ${Math.round(c.pressure)} hPa`} />
      </div>
    </section>
  );
};

/* ---------- next 24 hours ---------- */

export const Hourly = ({ hours, unit }) => (
  <section className="card" aria-labelledby="hourly-title">
    <h2 id="hourly-title" className="section-title">Next 24 hours</h2>
    <ol className="hours" tabIndex={0} aria-label="Hourly forecast, scroll for more">
      {hours.map((h, i) => (
        <li key={h.time}>
          <span className="muted small">{i === 0 ? 'Now' : hourLabel(h.time)}</span>
          <WeatherIcon code={h.code} isDay={h.isDay} size={36} title={describe(h.code).label} />
          <strong>{temp(h.temp, unit)}</strong>
          <span className={`rain ${h.rainChance >= 20 ? '' : 'rain-low'}`}>
            <DropIcon size={12} />
            {h.rainChance}%
          </span>
        </li>
      ))}
    </ol>
  </section>
);

/* ---------- 7 days ---------- */

export const Daily = ({ days, unit }) => (
  <section className="card" aria-labelledby="daily-title">
    <h2 id="daily-title" className="section-title">7-day forecast</h2>
    <ul className="days">
      {days.map((d, i) => {
        const { label } = describe(d.code);
        return (
          <li key={d.date} className={i === 0 ? 'day-today' : ''}>
            <p className="day-name">{dayName(d.date, days[0].date)}</p>
            <p className="muted small">{shortDate(d.date)}</p>
            <WeatherIcon code={d.code} size={56} />
            <p className="day-label">{label}</p>
            <p className="day-temps">
              <strong>{temp(d.max, unit)}</strong>
              <span className="muted">{temp(d.min, unit)}</span>
            </p>
            <span className={`rain ${d.rainChance >= 20 ? '' : 'rain-low'}`} title="Chance of rain">
              <DropIcon size={12} />
              {d.rainChance}%
            </span>
          </li>
        );
      })}
    </ul>
  </section>
);
