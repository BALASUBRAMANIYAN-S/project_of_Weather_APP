import { useCallback, useEffect, useRef, useState } from 'react';
import SearchBox from './components/SearchBox';
import WeatherIcon from './components/WeatherIcon';
import { CurrentCard, Daily, Highlights, Hourly } from './components/Weather';
import { CloseIcon, LocateIcon } from './components/Icons';
import useStoredState from './hooks/useStoredState';
import { approximateLocation, getWeather, reverseGeocode, samePlace } from './lib/api';
import { themeFor } from './lib/weatherCodes';
import { temp } from './lib/format';

const REFRESH_EVERY = 15 * 60 * 1000;
const MAX_RECENT = 6;

const DENIED = 'Location permission is blocked. Allow it from the icon at the left of the address bar, or search for your city.';
const APPROXIMATE = 'Showing your approximate location, based on your internet connection. Search for your city if it is not right.';

const Skeleton = () => (
  <div className="layout" aria-busy="true" aria-label="Loading weather">
    <div className="card skeleton tall" />
    <div className="tiles">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="card skeleton tile" />
      ))}
    </div>
    <div className="card skeleton wide" />
    <div className="card skeleton wide tall" />
  </div>
);

const App = () => {
  const [unit, setUnit] = useStoredState('weather-unit', 'C');
  const [recent, setRecent] = useStoredState('weather-recent', []);
  const [place, setPlace] = useStoredState('weather-place', null);
  const [state, setState] = useState({ status: place ? 'loading' : 'idle', data: null, error: '' });
  const [locating, setLocating] = useState(false);
  const [notice, setNotice] = useState('');
  const request = useRef(null);
  const firstPlace = useRef(place);

  const load = useCallback(
    async (target, { quiet = false } = {}) => {
      request.current?.abort();
      const ctrl = new AbortController();
      request.current = ctrl;
      setPlace(target);
      setNotice('');
      if (!quiet) {
        // keep showing the old numbers while refreshing the same place
        setState((s) => ({ status: 'loading', data: s.data && samePlace(s.data.place, target) ? s.data : null, error: '' }));
      }
      try {
        const data = await getWeather(target, ctrl.signal);
        setState({ status: 'ready', data, error: '' });
        setRecent((list) => [target, ...list.filter((p) => !samePlace(p, target))].slice(0, MAX_RECENT));
      } catch (err) {
        if (err.name === 'AbortError') return;
        setState((s) => (quiet && s.data ? { ...s, status: 'ready' } : { status: 'error', data: null, error: err.message }));
      }
    },
    [setPlace, setRecent]
  );

  // last place from the previous visit
  useEffect(() => {
    if (firstPlace.current) load(firstPlace.current);
  }, [load]);

  // keep the numbers fresh while the page is open
  useEffect(() => {
    if (!state.data) return undefined;
    const refreshIfStale = () => {
      if (document.visibilityState === 'visible' && Date.now() - state.data.fetchedAt > REFRESH_EVERY) {
        load(state.data.place, { quiet: true });
      }
    };
    const timer = setInterval(refreshIfStale, 60 * 1000);
    document.addEventListener('visibilitychange', refreshIfStale);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refreshIfStale);
    };
  }, [state.data, load]);

  // background and tab title follow the weather
  useEffect(() => {
    const c = state.data?.current;
    document.body.dataset.theme = c ? themeFor(c.code, c.isDay) : 'default';
    document.title = c ? `${temp(c.temp, unit)} ${state.data.place.name} · Weather Report` : 'Weather Report';
  }, [state.data, unit]);

  // Exact position first; if the browser cannot get one in time (common on desktop
  // PCs without GPS), fall back to the approximate location of the internet connection.
  const locate = () => {
    setLocating(true);
    setNotice('');

    const fallBackToApproximate = async () => {
      try {
        const area = await approximateLocation();
        load(area);
        setNotice(APPROXIMATE);
      } catch (err) {
        setNotice(err.message || 'Your location could not be found. Search for your city instead.');
      } finally {
        setLocating(false);
      }
    };

    if (!navigator.geolocation) {
      fallBackToApproximate();
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        const here = await reverseGeocode(coords.latitude, coords.longitude);
        setLocating(false);
        load(here);
      },
      (err) => {
        if (err.code === 1) {
          setLocating(false);
          setNotice(DENIED);
        } else {
          fallBackToApproximate(); // position unavailable or too slow
        }
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 30 * 60 * 1000 }
    );
  };

  const forget = (p) => setRecent((list) => list.filter((x) => !samePlace(x, p)));

  const { status, data, error } = state;
  const current = data && place && samePlace(data.place, place);

  return (
    <div className="app">
      <header className="topbar">
        <a href="./" className="brand" aria-label="Weather Report home">
          <WeatherIcon kind="partly" size={34} />
          <span>Weather Report</span>
        </a>
        <SearchBox onSelect={load} />
        <div className="top-actions">
          <button type="button" className="pill-btn" onClick={locate} disabled={locating} aria-label="Use my location">
            <LocateIcon size={18} className={locating ? 'pulse' : ''} />
            <span className="hide-sm">{locating ? 'Locating…' : 'My location'}</span>
          </button>
          <div className="unit-toggle" role="group" aria-label="Temperature unit">
            {['C', 'F'].map((u) => (
              <button key={u} type="button" aria-pressed={unit === u} onClick={() => setUnit(u)}>
                °{u}
              </button>
            ))}
          </div>
        </div>
      </header>

      {recent.length > 0 && (
        <nav className="recent" aria-label="Recent places">
          {recent.map((p) => (
            <span key={`${p.lat},${p.lon}`} className={`chip ${place && samePlace(p, place) ? 'chip-active' : ''}`}>
              <button type="button" onClick={() => load(p)} aria-current={place && samePlace(p, place) ? 'true' : undefined}>
                {p.name}
              </button>
              <button type="button" className="chip-x" onClick={() => forget(p)} aria-label={`Remove ${p.name} from recent places`}>
                <CloseIcon size={14} />
              </button>
            </span>
          ))}
        </nav>
      )}

      {notice && (
        <p className="notice" role="status">
          {notice}
        </p>
      )}

      <main>
        {status === 'idle' && (
          <section className="card welcome">
            <WeatherIcon kind="partly" size={110} />
            <h1>Check the weather anywhere</h1>
            <p className="muted">Search for a city above, or use your current location to see the weather now, hour by hour and for the week.</p>
            <button type="button" className="primary-btn" onClick={locate} disabled={locating}>
              <LocateIcon size={18} />
              {locating ? 'Finding you…' : 'Use my location'}
            </button>
          </section>
        )}

        {status === 'loading' && !data && <Skeleton />}

        {status === 'error' && (
          <section className="card welcome" role="alert">
            <h1>Weather not available</h1>
            <p className="muted">{error}</p>
            {place && (
              <button type="button" className="primary-btn" onClick={() => load(place)}>
                Try again
              </button>
            )}
          </section>
        )}

        {data && current && (
          <div className="layout">
            <CurrentCard data={data} unit={unit} onRefresh={() => load(data.place)} refreshing={status === 'loading'} />
            <Highlights data={data} unit={unit} />
            <Hourly hours={data.hourly} unit={unit} />
            <Daily days={data.daily} unit={unit} />
          </div>
        )}
      </main>

      <footer className="footer">
        Weather data by{' '}
        <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">
          Open-Meteo.com
        </a>
        {' · '}Place names for your location by{' '}
        <a href="https://www.bigdatacloud.com/" target="_blank" rel="noopener noreferrer">
          BigDataCloud
        </a>
      </footer>
    </div>
  );
};

export default App;
