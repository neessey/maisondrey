import { useEffect, useRef, useState, type ReactNode } from 'react';

const DURATION_MS = 3 * 60 * 1000; // 5 minutes
const STORAGE_KEY = 'site_first_visit';

function getStartTime(): number {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return Number(saved);
    const now = Date.now();
    localStorage.setItem(STORAGE_KEY, String(now));
    return now;
  } catch {
    return Date.now();
  }
}

function isExpired() {
  return Date.now() - getStartTime() >= DURATION_MS;
}

const BLOCKED_EVENTS = [
  'click', 'dblclick', 'mousedown', 'mouseup', 'contextmenu',
  'keydown', 'keypress', 'keyup',
  'wheel', 'touchstart', 'touchmove', 'touchend',
  'pointerdown', 'pointerup', 'submit', 'input', 'focusin',
  'dragstart', 'selectstart', 'copy', 'paste', 'cut',
];

export default function TimeLock({ children }: { children: ReactNode }) {
  const [locked, setLocked] = useState(isExpired);
  const appRef = useRef<HTMLDivElement>(null);

  // Programme le blocage pour le temps restant
  useEffect(() => {
    if (locked) return;
    const remaining = DURATION_MS - (Date.now() - getStartTime());
    const id = setTimeout(() => setLocked(true), Math.max(0, remaining));
    return () => clearTimeout(id);
  }, [locked]);

  // Gèle tout le site
  useEffect(() => {
    if (!locked) return;

    // Retire le focus (ex : un champ en cours de saisie)
    (document.activeElement as HTMLElement | null)?.blur();

    // Rend le site non interactif (ni clic, ni focus, ni clavier)
    appRef.current?.setAttribute('inert', '');

    // Bloque le scroll
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    document.body.style.userSelect = 'none';

    // Intercepte tous les événements avant qu'ils n'atteignent le site
    const stop = (e: Event) => {
      e.preventDefault();
      e.stopImmediatePropagation();
    };
    BLOCKED_EVENTS.forEach((ev) =>
      window.addEventListener(ev, stop, { capture: true, passive: false }),
    );

    return () => {
      BLOCKED_EVENTS.forEach((ev) =>
        window.removeEventListener(ev, stop, { capture: true }),
      );
    };
  }, [locked]);

  return (
    <>
      <div ref={appRef}>{children}</div>

      {locked && (
        // Couche invisible par-dessus tout le site
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 2147483647,
            background: 'transparent',
            cursor: 'default',
          }}
        />
      )}
    </>
  );
}