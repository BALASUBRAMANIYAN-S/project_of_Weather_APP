import { useEffect, useId, useRef, useState } from 'react';
import { placeLabel, searchPlaces } from '../lib/api';
import { PinIcon, SearchIcon } from './Icons';

/** City search with suggestions while typing. Arrow keys + Enter pick a place. */
const SearchBox = ({ onSelect }) => {
  const id = useId();
  const input = useRef(null);
  const [text, setText] = useState('');
  const [results, setResults] = useState([]);
  const [status, setStatus] = useState('idle'); // idle | loading | done | empty | error
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const name = text.split(',')[0].trim();
    if (name.length < 2) {
      setResults([]);
      setStatus('idle');
      return undefined;
    }
    const ctrl = new AbortController();
    const timer = setTimeout(async () => {
      setStatus('loading');
      try {
        const found = await searchPlaces(name, ctrl.signal);
        setResults(found);
        setActive(0);
        setStatus(found.length ? 'done' : 'empty');
      } catch (err) {
        if (err.name !== 'AbortError') {
          setResults([]);
          setStatus('error');
        }
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [text]);

  const choose = (place) => {
    onSelect(place);
    setText('');
    setResults([]);
    setStatus('idle');
    setOpen(false);
    input.current?.blur();
  };

  const submit = async (e) => {
    e.preventDefault();
    if (results[active]) return choose(results[active]);
    const name = text.split(',')[0].trim();
    if (name.length < 2) return undefined;
    setStatus('loading');
    setOpen(true);
    try {
      const found = await searchPlaces(name);
      if (found.length) choose(found[0]);
      else {
        setResults([]);
        setStatus('empty');
      }
    } catch {
      setStatus('error');
    }
    return undefined;
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown' && results.length) {
      e.preventDefault();
      setOpen(true);
      setActive((i) => (i + 1) % results.length);
    } else if (e.key === 'ArrowUp' && results.length) {
      e.preventDefault();
      setActive((i) => (i - 1 + results.length) % results.length);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  const showList = open && status !== 'idle';
  const listId = `${id}-list`;

  return (
    <form className="search" role="search" onSubmit={submit}>
      <SearchIcon className="search-icon" />
      <input
        ref={input}
        type="search"
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
        placeholder="Search a city"
        aria-label="Search a city"
        autoComplete="off"
        spellCheck="false"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={showList && results.length > 0}
        aria-controls={listId}
        aria-activedescendant={showList && results[active] ? `${id}-opt-${active}` : undefined}
      />
      {showList && (
        <div className="search-panel">
          {status === 'loading' && results.length === 0 && <p className="search-note">Searching…</p>}
          {status === 'empty' && <p className="search-note">No place found with that name. Check the spelling.</p>}
          {status === 'error' && <p className="search-note">Search is not available. Check your internet connection.</p>}
          {results.length > 0 && (
            <ul id={listId} role="listbox" aria-label="Places">
              {results.map((p, i) => (
                <li
                  key={p.id}
                  id={`${id}-opt-${i}`}
                  role="option"
                  aria-selected={i === active}
                  className={i === active ? 'active' : ''}
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => choose(p)}
                >
                  <PinIcon size={16} />
                  <span>
                    <strong>{p.name}</strong>
                    {placeLabel(p) && <small>{placeLabel(p)}</small>}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </form>
  );
};

export default SearchBox;
