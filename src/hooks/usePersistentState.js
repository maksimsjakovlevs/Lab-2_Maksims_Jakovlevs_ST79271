import { useEffect, useState } from 'react';

/** useState that is saved in localStorage under `key` and restored on reload. */
export function usePersistentState(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const raw = window.localStorage.getItem(key);
      return raw === null ? initial : JSON.parse(raw);
    } catch {
      return initial;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage can be full or blocked; the app still works without it */
    }
  }, [key, value]);

  return [value, setValue];
}
