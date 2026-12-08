// Weather data from Open-Meteo (free, no API key): https://open-meteo.com
// Place names for "use my location" from BigDataCloud's free client endpoint.
const GEOCODING = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST = 'https://api.open-meteo.com/v1/forecast';
const AIR_QUALITY = 'https://air-quality-api.open-meteo.com/v1/air-quality';
const REVERSE = 'https://api.bigdatacloud.net/data/reverse-geocode-client';

export class WeatherError extends Error {}

const getJSON = async (url, signal) => {
  let res;
  try {
    res = await fetch(url, { signal });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new WeatherError('Cannot reach the weather service. Check your internet connection and try again.');
  }
  if (!res.ok) throw new WeatherError('The weather service is not responding right now. Please try again in a moment.');
  return res.json();
};

const query = (params) => new URLSearchParams(params).toString();

export const placeLabel = (p) => [p.region, p.country].filter((x, i, all) => x && x !== p.name && all.indexOf(x) === i).join(', ');

export const samePlace = (a, b) => Boolean(a && b) && Math.abs(a.lat - b.lat) < 0.01 && Math.abs(a.lon - b.lon) < 0.01;

export const searchPlaces = async (text, signal) => {
  const name = text.split(',')[0].trim();
  if (name.length < 2) return [];
  const data = await getJSON(`${GEOCODING}?${query({ name, count: 6, language: 'en', format: 'json' })}`, signal);
  return (data.results || []).map((r) => ({
    id: r.id,
    name: r.name,
    region: r.admin1 || '',
    country: r.country || '',
    lat: r.latitude,
    lon: r.longitude,
  }));
};

export const reverseGeocode = async (lat, lon) => {
  const place = { id: `geo:${lat.toFixed(3)},${lon.toFixed(3)}`, name: 'Your location', region: '', country: '', lat, lon };
  try {
    const data = await getJSON(`${REVERSE}?${query({ latitude: lat, longitude: lon, localityLanguage: 'en' })}`);
    return {
      ...place,
      name: data.city || data.locality || place.name,
      region: data.principalSubdivision || '',
      country: data.countryName || '',
    };
  } catch {
    return place; // the weather still works without a name
  }
};

// Rough position from the internet connection (city level), used when the browser
// cannot get an exact position in time, which is common on desktop PCs without GPS.
export const approximateLocation = async () => {
  const data = await getJSON(`${REVERSE}?${query({ localityLanguage: 'en' })}`);
  if (typeof data.latitude !== 'number' || typeof data.longitude !== 'number') {
    throw new WeatherError('Your location could not be found. Search for your city instead.');
  }
  return {
    id: `ip:${data.latitude.toFixed(2)},${data.longitude.toFixed(2)}`,
    name: data.city || data.locality || 'Your area',
    region: data.principalSubdivision || '',
    country: data.countryName || '',
    lat: data.latitude,
    lon: data.longitude,
  };
};

const CURRENT = [
  'temperature_2m',
  'relative_humidity_2m',
  'apparent_temperature',
  'is_day',
  'precipitation',
  'weather_code',
  'surface_pressure',
  'wind_speed_10m',
  'wind_direction_10m',
  'wind_gusts_10m',
];
const HOURLY = ['temperature_2m', 'weather_code', 'precipitation_probability', 'is_day', 'visibility'];
const DAILY = [
  'weather_code',
  'temperature_2m_max',
  'temperature_2m_min',
  'sunrise',
  'sunset',
  'precipitation_probability_max',
  'uv_index_max',
  'wind_speed_10m_max',
];

const getAirQuality = async (place, signal) => {
  try {
    const data = await getJSON(
      `${AIR_QUALITY}?${query({ latitude: place.lat, longitude: place.lon, current: 'us_aqi,pm2_5,pm10', timezone: 'auto' })}`,
      signal
    );
    const c = data.current || {};
    return c.us_aqi == null ? null : { aqi: c.us_aqi, pm25: c.pm2_5, pm10: c.pm10 };
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    return null; // air quality is extra; the page works without it
  }
};

// All values come back in °C, km/h, metres and hPa. The page converts them for °F.
export const getWeather = async (place, signal) => {
  const params = {
    latitude: place.lat,
    longitude: place.lon,
    current: CURRENT.join(','),
    hourly: HOURLY.join(','),
    daily: DAILY.join(','),
    timezone: 'auto',
    forecast_days: 7,
  };
  const [data, air] = await Promise.all([getJSON(`${FORECAST}?${query(params)}`, signal), getAirQuality(place, signal)]);
  if (!data.current || !data.hourly || !data.daily) throw new WeatherError('No weather data is available for this place.');

  const c = data.current;
  const h = data.hourly;
  const d = data.daily;

  // times are local to the place, e.g. "2026-12-08T14:15"
  const hourStart = `${c.time.slice(0, 13)}:00`;
  const now = Math.max(0, h.time.indexOf(hourStart));

  const hourly = h.time.slice(now, now + 24).map((time, i) => ({
    time,
    temp: h.temperature_2m[now + i],
    code: h.weather_code[now + i],
    isDay: h.is_day[now + i] === 1,
    rainChance: h.precipitation_probability[now + i] ?? 0,
  }));

  const daily = d.time.map((date, i) => ({
    date,
    code: d.weather_code[i],
    max: d.temperature_2m_max[i],
    min: d.temperature_2m_min[i],
    sunrise: d.sunrise[i],
    sunset: d.sunset[i],
    rainChance: d.precipitation_probability_max[i] ?? 0,
    uv: d.uv_index_max[i] ?? 0,
    windMax: d.wind_speed_10m_max[i],
  }));

  return {
    place,
    timezone: data.timezone_abbreviation || data.timezone,
    current: {
      time: c.time,
      temp: c.temperature_2m,
      feelsLike: c.apparent_temperature,
      humidity: c.relative_humidity_2m,
      isDay: c.is_day === 1,
      code: c.weather_code,
      pressure: c.surface_pressure,
      wind: c.wind_speed_10m,
      windDirection: c.wind_direction_10m,
      gusts: c.wind_gusts_10m,
      precipitation: c.precipitation,
      visibility: h.visibility?.[now] ?? null,
    },
    hourly,
    daily,
    air,
    fetchedAt: Date.now(),
  };
};
