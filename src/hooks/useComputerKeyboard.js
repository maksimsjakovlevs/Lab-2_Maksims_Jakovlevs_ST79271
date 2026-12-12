import { useEffect, useRef } from 'react';
import { noteForKeyCode } from '../lib/notes.js';

/**
 * Connects the physical keyboard to the piano.
 * Handlers are kept in a ref, so the listeners are added once and always call the latest version.
 */
export function useComputerKeyboard(onDown, onUp) {
  const handlers = useRef({ onDown, onUp });
  handlers.current = { onDown, onUp };

  useEffect(() => {
    const held = new Set();

    // Letters are only ignored where they mean typing. Checkboxes and sliders
    // do not use letter keys, so the piano keeps playing when they have focus.
    const isTyping = (e) => {
      const el = e.target;
      if (!el || !el.tagName) return false;
      if (el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable) return true;
      return el.tagName === 'INPUT' && !['checkbox', 'radio', 'range', 'button'].includes(el.type);
    };

    const down = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || isTyping(e)) return;
      const note = noteForKeyCode(e.code);
      if (!note || held.has(note.id)) return;
      held.add(note.id);
      e.preventDefault();
      handlers.current.onDown(note.id);
    };

    const up = (e) => {
      const note = noteForKeyCode(e.code);
      if (!note || !held.has(note.id)) return;
      held.delete(note.id);
      handlers.current.onUp(note.id);
    };

    // Release everything if the window loses focus while a key is held.
    const blur = () => {
      held.forEach((id) => handlers.current.onUp(id));
      held.clear();
    };

    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', blur);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', blur);
    };
  }, []);
}
