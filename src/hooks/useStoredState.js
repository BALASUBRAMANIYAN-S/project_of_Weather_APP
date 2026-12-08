import { useEffect, useState } from 'react';

// useState that is remembered in the browser between visits
const useStoredState = (key, initial) => {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved === null ? initial : JSON.parse(saved);
    } catch {
      return initial;
    }
  });

  useEffect(() => {
    try {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // private mode or storage full: the app still works, it just forgets
    }
  }, [key, value]);

  return [value, setValue];
};

export default useStoredState;
