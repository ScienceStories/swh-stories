import Box from '@mui/material/Box';

import styles from './RollingCount.styles';

const formatCount = new Intl.NumberFormat('en-US').format;

// Once round from zero, then on to the digit.
const toReel = (digit: number) => Array.from({ length: 11 + digit }, (_, step) => step);

interface Props {
  readonly count: number;
  /** Whether it has come into view, which sets it rolling. */
  readonly isRolling: boolean;
}

/** A count that rolls up to its number, then shows there are more: the archive keeps growing. */
export default function RollingCount({ count, isRolling }: Props) {
  const text = formatCount(count);
  const inView = isRolling || undefined;
  return (
    <>
      <Box component="span" sx={styles.text}>{`${text}+`}</Box>
      <span aria-hidden>
        {Array.from(text, (character, position) => ({ character, position }))
          .map(({ character, position }) => {
            if (!/\d/.test(character)) {
              return <Box key={position} component="span" sx={styles.separator}>{character}</Box>;
            }
            const reel = toReel(Number(character));
            return (
              <Box key={position} component="span" sx={styles.digit}>
                <Box component="span" data-in-view={inView} sx={styles.reel(position, reel.length)}>
                  {reel.map((step) => <span key={step}>{step % 10}</span>)}
                </Box>
              </Box>
            );
          })}
        <Box component="span" data-in-view={inView} sx={styles.plus(text.length)}>+</Box>
      </span>
    </>
  );
}
