import PauseIcon from '@mui/icons-material/Pause';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import Box from '@mui/material/Box';
import { observer } from 'mobx-react-lite';
import {
  type FocusEvent, useEffect, useRef, useState,
} from 'react';
import { Link } from 'react-router';
import { useLocale } from 'react-stories-api';

import styles, { type LineTiming, TYPE_MS } from './CodePlate.styles';
import {
  countLetters, type Excerpt, EXCERPTS, FIRST_EXCERPT,
} from './excerpts';

// Each line types for as long as its share of the excerpt's letters, one after another.
const timeLines = ({ lines }: Excerpt): LineTiming[] => {
  const letters = lines.map((line) => Math.max(1, countLetters(line.map(({ text }) => text).join(''))));
  const total = letters.reduce((sum, count) => sum + count, 0);
  let typed = 0;
  return letters.map((count, index) => {
    const delayMs = Math.round((typed / total) * TYPE_MS);
    typed += count;
    return {
      delayMs,
      durationMs: Math.round((count / total) * TYPE_MS),
      isLast: index === letters.length - 1,
      letters: count,
    };
  });
};

const TIMINGS = new Map(EXCERPTS.map((excerpt) => [excerpt.storyId, timeLines(excerpt)]));

/**
 * Source code of the programs themselves, typed out a program at a time: a few lines of the files
 * kept in the Software Heritage archive, each with its identifier there and its story here. The
 * plate moves on by itself while it is on screen, and waits while the reader points at it, tabs
 * into it, or stops it. Choosing a program stops it on that one.
 */
const CodePlate = observer(() => {
  const { t } = useLocale();
  const rootRef = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(FIRST_EXCERPT);
  const [isCycling, setIsCycling] = useState(true);
  const [isHeld, setIsHeld] = useState(false);
  const [isOnScreen, setIsOnScreen] = useState(true);
  const excerpt = EXCERPTS[index];
  const timings = TIMINGS.get(excerpt.storyId)!;

  useEffect(() => {
    const visibility = new IntersectionObserver(([entry]) => setIsOnScreen(entry.isIntersecting));
    visibility.observe(rootRef.current!);
    return () => visibility.disconnect();
  }, []);

  const choose = (next: number) => {
    setIndex(next);
    setIsCycling(false);
  };
  const handleBlur = (event: FocusEvent) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setIsHeld(false);
  };
  const handleFocus = (event: FocusEvent) => {
    if (event.target.matches(':focus-visible')) setIsHeld(true);
  };
  const lastLine = excerpt.firstLine + excerpt.lines.length - 1;

  return (
    <Box
      ref={rootRef}
      component="figure"
      onBlur={handleBlur}
      onFocus={handleFocus}
      sx={styles.root}
    >
      <Box
        onPointerEnter={(event) => setIsHeld(event.pointerType === 'mouse')}
        onPointerLeave={() => setIsHeld(false)}
        sx={styles.window}
      >
        <div>
          <Box sx={styles.file}>
            <span>{excerpt.file}</span>
            <span>{`${excerpt.firstLine}–${lastLine}`}</span>
          </Box>
          <Box key={excerpt.storyId} component="pre" sx={styles.code(excerpt.columns)}>
            <code>
              {excerpt.lines.map((line, lineIndex) => {
                const number = excerpt.firstLine + lineIndex;
                return (
                  <Box key={number} component="span" sx={styles.line}>
                    <Box aria-hidden component="span" sx={styles.number}>
                      <span>{number}</span>
                    </Box>
                    <Box component="span" sx={styles.text(timings[lineIndex])}>
                      <span>
                        {line.map(({ column, kind, text }) => (
                          <Box key={column} component="span" sx={styles.token(kind)}>{text}</Box>
                        ))}
                      </span>
                    </Box>
                  </Box>
                );
              })}
            </code>
          </Box>
        </div>
      </Box>
      <figcaption>
        <Box key={excerpt.storyId} component="p" sx={styles.caption}>
          {t(`code.gloss.${excerpt.storyId}`)}
        </Box>
        <Box sx={styles.links}>
          <Box component={Link} sx={styles.storyLink} to={`/${excerpt.collection}/${excerpt.storyId}`}>
            {t('code.story')}
          </Box>
          <Box
            aria-label={`${t('code.archive')}: ${excerpt.file}`}
            component="a"
            href={excerpt.url}
            rel="noreferrer"
            sx={styles.archiveLink}
            target="_blank"
            title={t('code.archive')}
          >
            {excerpt.swhid}
          </Box>
        </Box>
      </figcaption>
      <Box sx={styles.controls}>
        <Box aria-label={t('code.programs')} role="group" sx={styles.programs}>
          {EXCERPTS.map(({ program, storyId }, programIndex) => (
            <Box
              key={storyId}
              aria-pressed={programIndex === index}
              component="button"
              onClick={() => choose(programIndex)}
              sx={styles.program(programIndex === index)}
              type="button"
            >
              {programIndex === index ? (
                <Box
                  aria-hidden
                  component="span"
                  onAnimationEnd={() => setIndex((index + 1) % EXCERPTS.length)}
                  sx={styles.progress(isCycling, !isHeld && isOnScreen)}
                />
              ) : null}
              {program}
            </Box>
          ))}
        </Box>
        <Box
          aria-label={t(isCycling ? 'code.pause' : 'code.play')}
          component="button"
          onClick={() => setIsCycling(!isCycling)}
          sx={styles.control}
          title={t(isCycling ? 'code.pause' : 'code.play')}
          type="button"
        >
          {isCycling ? <PauseIcon /> : <PlayArrowIcon />}
        </Box>
      </Box>
    </Box>
  );
});

export default CodePlate;
