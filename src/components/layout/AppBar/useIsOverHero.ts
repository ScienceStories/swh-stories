import { useCallback, useSyncExternalStore } from 'react';

const subscribe = (onChange: () => void) => {
  window.addEventListener('resize', onChange);
  window.addEventListener('scroll', onChange, { passive: true });
  return () => {
    window.removeEventListener('resize', onChange);
    window.removeEventListener('scroll', onChange);
  };
};

/** Whether the bar still lies over the top of the home page's split opening. */
export default function useIsOverHero(isHome: boolean) {
  const getSnapshot = useCallback(() => {
    if (!isHome) return false;
    // Before the title reaches the bar: from there on the bar needs a ground of its own.
    return window.scrollY < 8;
  }, [isHome]);
  return useSyncExternalStore(subscribe, getSnapshot, () => isHome);
}
