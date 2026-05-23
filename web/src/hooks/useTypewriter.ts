// ========================================
// useTypewriter — 最简打字机
// ========================================

import { useState, useEffect, useRef } from 'react';
import { useSettingsStore } from '../store/settingsStore';

export function useTypewriter(text: string) {
  const [out, setOut] = useState('');
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const speed = useSettingsStore(s => s.textSpeed);

  useEffect(() => {
    setOut('');
    setDone(false);
    if (!text) { setDone(true); return; }

    const delay = 50 / Math.max(0.1, speed);
    let i = 0;
    timer.current = setInterval(() => {
      i++;
      if (i >= text.length) {
        setOut(text);
        setDone(true);
        if (timer.current) clearInterval(timer.current);
      } else {
        setOut(text.slice(0, i));
      }
    }, delay);

    return () => { if (timer.current) clearInterval(timer.current); };
  }, [text, speed]);

  return { out, done };
}
