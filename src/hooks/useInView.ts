import {
  type RefObject, useEffect, useRef, useState,
} from 'react';

type Options = {
  readonly rootMargin?: string;
  readonly threshold?: number;
};

/**
 * True once the element has entered the viewport. Observes once and then disconnects, so a reveal
 * plays a single time. True from the start where IntersectionObserver is missing.
 */
const useInView = <T extends HTMLElement>({
  rootMargin = '0px 0px -12% 0px',
  threshold = 0.15,
}: Options = {}): [RefObject<T | null>, boolean] => {
  const ref = useRef<T>(null);
  const [isInView, setIsInView] = useState(() => typeof IntersectionObserver === 'undefined');

  useEffect(() => {
    const element = ref.current;
    if (!element || isInView) {
      return undefined;
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setIsInView(true);
        observer.disconnect();
      }
    }, { rootMargin, threshold });
    observer.observe(element);
    return () => observer.disconnect();
  }, [isInView, rootMargin, threshold]);

  return [ref, isInView];
};

export default useInView;
