// Values arrive in metric. °F also switches wind to mph and visibility to miles.

export const toUnit = (celsius, unit) => (unit === 'F' ? (celsius * 9) / 5 + 32 : celsius);

export const temp = (celsius, unit) => (celsius == null ? '–' : `${Math.round(toUnit(celsius, unit))}°`);

export const speed = (kmh, unit) => (unit === 'F' ? `${Math.round(kmh * 0.621371)} mph` : `${Math.round(kmh)} km/h`);

export const distance = (metres, unit) => {
  if (metres == null) return '–';
  const value = unit === 'F' ? metres / 1609.34 : metres / 1000;
  return `${value < 10 ? value.toFixed(1) : Math.round(value)} ${unit === 'F' ? 'mi' : 'km'}`;
};

// Open-Meteo times are already local to the place ("2026-12-08T14:15"), so they are read
// as text instead of being converted to the visitor's own time zone.
const parts = (iso) => {
  const [date, time = '00:00'] = iso.split('T');
  const [y, m, d] = date.split('-').map(Number);
  const [hh, mm] = time.split(':').map(Number);
  return { y, m, d, hh, mm };
};

export const clock = (iso) => {
  const { hh, mm } = parts(iso);
  return `${hh % 12 || 12}:${String(mm).padStart(2, '0')} ${hh < 12 ? 'AM' : 'PM'}`;
};

export const hourLabel = (iso) => {
  const { hh } = parts(iso);
  return `${hh % 12 || 12} ${hh < 12 ? 'AM' : 'PM'}`;
};

const asUTC = (iso) => {
  const { y, m, d } = parts(iso);
  return new Date(Date.UTC(y, m - 1, d));
};

export const longDate = (iso) => asUTC(iso).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });

export const shortDate = (date) => asUTC(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' });

export const dayName = (date, today) => {
  const diff = Math.round((asUTC(date) - asUTC(today)) / 86400000);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  return asUTC(date).toLocaleDateString('en-IN', { weekday: 'short', timeZone: 'UTC' });
};

export const minutesBetween = (a, b) => {
  const p = parts(a);
  const q = parts(b);
  return q.hh * 60 + q.mm - (p.hh * 60 + p.mm);
};

export const duration = (minutes) => `${Math.floor(minutes / 60)}h ${minutes % 60}m`;

const DIRECTIONS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
export const compass = (deg) => DIRECTIONS[Math.round(deg / 45) % 8];

export const uvLevel = (uv) => {
  if (uv < 3) return { label: 'Low', tone: 'good' };
  if (uv < 6) return { label: 'Moderate', tone: 'fair' };
  if (uv < 8) return { label: 'High', tone: 'poor' };
  if (uv < 11) return { label: 'Very high', tone: 'bad' };
  return { label: 'Extreme', tone: 'bad' };
};

export const aqiLevel = (aqi) => {
  if (aqi <= 50) return { label: 'Good', tone: 'good' };
  if (aqi <= 100) return { label: 'Moderate', tone: 'fair' };
  if (aqi <= 150) return { label: 'Unhealthy for sensitive groups', tone: 'poor' };
  if (aqi <= 200) return { label: 'Unhealthy', tone: 'bad' };
  if (aqi <= 300) return { label: 'Very unhealthy', tone: 'bad' };
  return { label: 'Hazardous', tone: 'bad' };
};

export const humidityNote = (h) => (h < 30 ? 'Dry' : h <= 60 ? 'Comfortable' : h <= 80 ? 'Humid' : 'Very humid');
