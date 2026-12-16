import Box from '@mui/material/Box';
import { useLayoutEffect, useState } from 'react';

import { loaderHandoffStore } from '../../../state/loaderHandoffStore';
import { prefersReducedMotion } from '../../../utils/motion';
import { BRACKETS, VIEW_BOX } from './brackets';
import styles, { ARRIVE_DELAY_MS, HOLD_FADE_MS, WHEEL_DRAWN_MS } from './SiteLoader.styles';
import type { SiteLoaderKind, SiteLoaderProps } from './SiteLoader.types';

// The SDK can swap one loading page for another between the steps of a load (the collection, then
// its stories). A loader mounted while another is showing, or within this long of the last one
// leaving, continues its drawing.
const CONTINUE_WITHIN_MS = 800;
const session = { endedAt: -Infinity, mounted: 0, startedAt: 0 };

const getElapsedMs = () => {
  const now = performance.now();
  if (!session.mounted && now - session.endedAt > CONTINUE_WITHIN_MS) {
    session.startedAt = now;
  }
  return now - session.startedAt;
};

// Handing over to the page that was loading, which comes into focus through glass. A story that
// arrives with the wheel half drawn would cut it off, so the app holds a copy over the story until
// the wheel is whole. Only a story's loader is held: it fills the window, as the held copy does.
const handOver = (kind: SiteLoaderKind, elapsedMs: number) => {
  if (prefersReducedMotion()) {
    return;
  }
  const isHeld = kind === 'story' && elapsedMs >= ARRIVE_DELAY_MS && elapsedMs < WHEEL_DRAWN_MS;
  const remainingMs = isHeld ? WHEEL_DRAWN_MS - elapsedMs : 0;
  if (isHeld) {
    loaderHandoffStore.hold(remainingMs, HOLD_FADE_MS);
  }
  loaderHandoffStore.reveal(kind, remainingMs);
};

/**
 * The site's loading page: a wheel of code brackets in the Software Heritage colors, typed in one
 * after another, then lit by a wave going round for as long as the load lasts. The SDK passes it
 * as the loading page's icon; it covers the SDK's spinner and message, which stay underneath for
 * assistive technology, so it is decorative here.
 */
export default function SiteLoader({ isHeld = false, kind, label }: SiteLoaderProps) {
  const [elapsedMs] = useState(getElapsedMs);

  // A layout effect, so the hold and the reveal are in place before the page it gives way to is
  // first painted.
  useLayoutEffect(() => {
    session.mounted += 1;
    return () => {
      session.mounted -= 1;
      const now = performance.now();
      session.endedAt = now;
      if (!isHeld) {
        handOver(kind, now - session.startedAt);
      }
    };
  }, [isHeld, kind]);

  return (
    <Box
      aria-hidden
      data-site-loader
      sx={styles.root}
    >
      <Box sx={styles.content}>
        <Box
          component="svg"
          sx={styles.wheel}
          viewBox={VIEW_BOX}
        >
          {BRACKETS.map(({
            angle, color, d, order,
          }) => (
            <g
              key={order}
              transform={`rotate(${angle})`}
            >
              <Box
                component="path"
                d={d}
                sx={styles.bracket(color, order, elapsedMs)}
              />
            </g>
          ))}
        </Box>
        <Box
          component="span"
          sx={styles.label(elapsedMs)}
        >
          {label}
        </Box>
      </Box>
    </Box>
  );
}
