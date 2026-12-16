import { keyframes } from '@mui/material/styles';

import {
  codeLabel,
  focusRing,
  fonts,
  layout,
  motion,
  onInk,
  palette,
  proseType,
  quick,
  REDUCED_MOTION,
  syntax,
} from '../../../configs/designTokens';
import type { TokenKind } from './excerpts';

// How long a whole excerpt takes to type, whatever its length, and how long it then stays.
export const TYPE_MS = 3600;
const READ_MS = 6400;
// The ink slides in under the title first.
const START_MS = 500;

// A laptop's window, with the browser's own bars taken off.
const SHORT = '@media (min-width: 900px) and (max-height: 820px)';

// Whole a moment before the end: the last of the steps can otherwise be rounded away.
const type = keyframes`
  from { clip-path: inset(-20% 100% -20% 0); }
  99%, to { clip-path: inset(-20% 0 -20% 0); }
`;

// The caret runs along the end of what has been typed, and goes when its line is done.
const run = keyframes`
  0% { left: 0; opacity: 1; }
  99% { left: 100%; opacity: 1; }
  99.1%, to { left: 100%; opacity: 0; }
`;

const blink = keyframes`
  0%, 49% { opacity: 1; }
  50%, 100% { opacity: 0; }
`;

const fill = keyframes`
  from { transform: scaleX(0); }
  to { transform: none; }
`;

const arrive = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: none; }
`;

const TOKEN_COLORS: Record<TokenKind, string> = {
  c: syntax.comment,
  k: syntax.keyword,
  n: syntax.number,
  s: syntax.string,
  t: syntax.text,
};

const quietLink = {
  textDecoration: 'none',
  transition: `color ${quick}`,

  '&:focus-visible': focusRing(palette.yellow),
};

export type LineTiming = {
  readonly delayMs: number;
  readonly durationMs: number;
  readonly isLast: boolean;
  readonly letters: number;
};

const styles = {
  archiveLink: {
    ...codeLabel,
    ...quietLink,
    display: 'block',
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',

    '&&&': { color: onInk.muted },
    '&&&:hover': { color: palette.paper },
  },
  caption: {
    ...proseType,
    animation: `${arrive} ${motion.duration.enter}ms ${motion.easing.enter} both`,
    color: onInk.text,
    fontSize: { md: '1.25rem', xs: '1.125rem' },
    lineHeight: 1.4,
    m: 0,
    maxWidth: '34em',
    // Two lines kept for it, so the controls below stay put from one excerpt to the next.
    minHeight: { md: '2.8em', xs: '4.2em' },

    [REDUCED_MOTION]: { animation: 'none' },
    [SHORT]: { fontSize: '1.125rem' },
  },
  // Sized so the longest line fits the plate: a column of IBM Plex Mono is 0.6em wide.
  code: (columns: number) => ({
    color: syntax.text,
    fontFamily: fonts.code,
    fontSize: `clamp(0.5rem, calc((100cqi - var(--numbers)) / ${(columns * 0.6).toFixed(1)}), var(--largest))`,
    fontVariantLigatures: 'none',
    lineHeight: 1.62,
    m: 0,
    tabSize: 4,
  }),
  control: {
    ...codeLabel,
    alignItems: 'center',
    appearance: 'none',
    background: 'none',
    border: 0,
    color: onInk.muted,
    cursor: 'pointer',
    display: 'inline-flex',
    flex: '0 0 auto',
    height: 44,
    justifyContent: 'center',
    marginInlineStart: 'auto',
    p: 0,
    transition: `color ${quick}`,
    width: 44,

    '& .MuiSvgIcon-root': { fontSize: 20 },
    '&:focus-visible': focusRing(palette.yellow),
    '&:hover': { color: palette.paper },
    [REDUCED_MOTION]: { display: 'none' },
  },
  controls: {
    alignItems: 'stretch',
    borderTop: `1px solid ${onInk.hairline}`,
    display: 'flex',
    mt: { md: 2.5, xs: 2 },

    [SHORT]: { mt: 1.5 },
  },
  file: {
    ...codeLabel,
    color: onInk.muted,
    display: 'flex',
    gap: 2,
    mb: { md: 2, xs: 1.5 },

    [SHORT]: { mb: 1 },
  },
  line: {
    display: 'flex',
  },
  links: {
    alignItems: 'baseline',
    display: 'flex',
    gap: 3,
    mt: 1.5,

    [SHORT]: { mt: 0.5 },
  },
  number: {
    color: onInk.hairline,
    flex: '0 0 auto',
    textAlign: 'right',
    userSelect: 'none',
    width: 'var(--numbers)',

    '& > span': {
      display: { md: 'inline', xs: 'none' },
      pr: '1.6em',
    },
  },
  program: (isCurrent: boolean) => ({
    ...codeLabel,
    appearance: 'none',
    background: 'none',
    border: 0,
    color: isCurrent ? palette.paper : onInk.muted,
    cursor: 'pointer',
    flex: '0 0 auto',
    fontSize: { md: '0.8125rem', xs: '0.75rem' },
    minHeight: 44,
    p: 0,
    position: 'relative',
    transition: `color ${quick}`,
    whiteSpace: 'nowrap',

    '&:focus-visible': focusRing(palette.yellow, '-2px'),
    '&:hover': { color: palette.paper },
  }),
  programs: {
    display: 'flex',
    gap: { md: 3.5, xs: 1.75 },
    minWidth: 0,
    overflowX: 'auto',
    scrollbarWidth: 'none',
  },
  // How far along the excerpt is, on the rule above its name. Its end brings in the next one.
  progress: (isCycling: boolean, isRunning: boolean) => ({
    animation: isCycling ? `${fill} ${START_MS + TYPE_MS + READ_MS}ms linear both` : 'none',
    animationPlayState: isRunning ? 'running' : 'paused',
    bgcolor: palette.yellow,
    height: '2px',
    insetInline: 0,
    position: 'absolute',
    top: 0,
    transformOrigin: 'left center',

    [REDUCED_MOTION]: { animation: 'none' },
  }),
  root: {
    '--largest': 'min(1.25rem, 1.72svh)',
    '--numbers': { md: '3.25rem', xs: '0px' },
    bgcolor: { md: 'transparent', xs: palette.ink },
    boxSizing: 'border-box',
    color: onInk.text,
    display: 'flex',
    flexDirection: 'column',
    m: 0,
    minWidth: 0,
    pb: { md: 2, xs: 1 },
    pt: { md: 0, xs: 4 },
    px: { md: 0, xs: layout.gutter.xs },

    [SHORT]: { '--largest': '1.55svh' },
  },
  storyLink: {
    ...quietLink,
    flex: '0 0 auto',
    fontSize: '1.0625rem',
    fontWeight: 700,

    '&&&': { color: palette.yellow },
    '&&&:hover': { color: palette.paper },
  },
  text: ({
    delayMs, durationMs, isLast, letters,
  }: LineTiming) => ({
    flex: '0 0 auto',
    position: 'relative',
    whiteSpace: 'pre',

    '& > span': {
      animation: `${type} ${durationMs}ms steps(${letters}, end) ${START_MS + delayMs}ms both`,
      display: 'inline-block',
    },
    '&::after': {
      animation: [
        `${run} ${durationMs}ms steps(${letters}, end) ${START_MS + delayMs}ms forwards`,
        ...(isLast ? [`${blink} 1060ms step-end ${START_MS + delayMs + durationMs}ms infinite`] : []),
      ].join(', '),
      bgcolor: palette.yellow,
      bottom: '0.2em',
      content: '""',
      left: isLast ? '100%' : 0,
      opacity: 0,
      position: 'absolute',
      top: '0.2em',
      width: '0.55em',
    },
    [REDUCED_MOTION]: {
      '& > span': { animation: 'none' },
      '&::after': { display: 'none' },
    },
  }),
  token: (kind: TokenKind) => ({
    color: TOKEN_COLORS[kind],
    fontStyle: kind === 'c' ? 'italic' : 'normal',
  }),
  // Tall enough for the longest excerpt, so nothing below moves as they change.
  window: {
    alignItems: 'safe center',
    containerType: 'inline-size',
    display: 'grid',
    flex: '1 1 auto',
    minHeight: { md: 0, xs: 292 },
    minWidth: 0,
    overflow: 'hidden',
    pb: { md: 2.5, xs: 2 },

    [SHORT]: { pb: 1 },
  },
};

export default styles;
