import { useEffect } from 'react';
import { useLocation } from 'react-router';

import { getScrollBehavior } from '../utils/motion';

// How long the page above the target can keep loading in and moving it.
const SETTLE_MS = 5000;

// The reader has taken over, and the page stops following the link.
const TAKEOVER_EVENTS = ['keydown', 'pointerdown', 'touchstart', 'wheel'] as const;

/**
 * Brings the part of the page the address names (`/#about`) to the top, and keeps it there while
 * what is above it loads in, until the reader does anything.
 */
export default function useHashScroll() {
  const { hash, key } = useLocation();

  useEffect(() => {
    const target = hash ? document.getElementById(hash.slice(1)) : null;
    if (!target) {
      return undefined;
    }
    target.scrollIntoView({ behavior: getScrollBehavior() });

    let height = document.body.scrollHeight;
    const resize = new ResizeObserver(() => {
      if (document.body.scrollHeight !== height) {
        height = document.body.scrollHeight;
        target.scrollIntoView({ behavior: getScrollBehavior() });
      }
    });
    const stop = () => resize.disconnect();
    resize.observe(document.body);
    const timer = window.setTimeout(stop, SETTLE_MS);
    TAKEOVER_EVENTS.forEach((name) => {
      window.addEventListener(name, stop, { once: true, passive: true });
    });
    return () => {
      stop();
      window.clearTimeout(timer);
      TAKEOVER_EVENTS.forEach((name) => window.removeEventListener(name, stop));
    };
  }, [hash, key]);
}
