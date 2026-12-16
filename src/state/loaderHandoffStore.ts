import { action, computed, makeObservable, observable } from 'mobx';

import type { SiteLoaderKind } from '../components/presentational/SiteLoader/SiteLoader.types';
import { motion } from '../configs/designTokens';

export type LoaderHoldPhase = 'holding' | 'idle' | 'leaving';

// How long a page takes to come into focus once its loader lets go of it.
const REVEAL_MS = motion.duration.enter;

/**
 * What happens as a loading page gives way to the page it was loading. A story that arrives
 * mid-drawing has the drawing held over it until the wheel is whole, then faded off, so
 * it never flashes a half-drawn wheel. Whichever page follows, a story or a collection, comes into
 * focus through glass as the loader leaves.
 */
class LoaderHandoffStore {
  phase: LoaderHoldPhase = 'idle';

  /** The kind of page coming into focus, while it does. */
  revealing: SiteLoaderKind | null = null;

  // Plumbing, not state: the pending switches to `leaving` and `idle`, and the reveal's end.
  private holdTimers: number[] = [];

  private revealTimer = 0;

  constructor() {
    makeObservable<this, 'holdTimers' | 'revealTimer'>(this, {
      hold: action,
      holdTimers: false,
      isRevealWaiting: computed,
      phase: observable,
      reveal: action,
      revealing: observable,
      revealTimer: false,
      setPhase: action,
      setRevealing: action,
    });
  }

  /** Whether the page underneath waits at the frost for a held drawing to start leaving. */
  get isRevealWaiting() {
    return this.phase === 'holding';
  }

  /** Hold the drawing for `remainingMs`, then fade it out over `fadeMs`. */
  hold(remainingMs: number, fadeMs: number) {
    this.holdTimers.forEach((timer) => window.clearTimeout(timer));
    this.phase = 'holding';
    this.holdTimers = [
      window.setTimeout(() => this.setPhase('leaving'), remainingMs),
      window.setTimeout(() => this.setPhase('idle'), remainingMs + fadeMs),
    ];
  }

  /** Bring a `kind` of page into focus, starting in `startMs` (once a held drawing leaves). */
  reveal(kind: SiteLoaderKind, startMs: number) {
    window.clearTimeout(this.revealTimer);
    this.revealing = kind;
    // Kept a little past the end: the focus is whole by then, so letting go changes nothing.
    this.revealTimer = window.setTimeout(() => this.setRevealing(null), startMs + REVEAL_MS + 100);
  }

  setPhase(phase: LoaderHoldPhase) {
    this.phase = phase;
  }

  setRevealing(kind: SiteLoaderKind | null) {
    this.revealing = kind;
  }
}

export const loaderHandoffStore = new LoaderHandoffStore();
