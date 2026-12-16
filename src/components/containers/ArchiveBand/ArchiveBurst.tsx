import Box from '@mui/material/Box';

import useInView from '../../../hooks/useInView';
import styles from './ArchiveBurst.styles';
import { RING_VIEW_BOX, RINGS } from './rings';

/** The band's ground: the colors of the Software Heritage mark, and its brackets radiating. */
export default function ArchiveBurst() {
  const [ref, isInView] = useInView<HTMLDivElement>();
  return (
    <Box ref={ref} aria-hidden sx={styles.root}>
      <Box sx={styles.glow} />
      {RINGS.map((ring) => (
        <Box key={ring.index} data-in-view={isInView || undefined} sx={styles.ring(ring)}>
          <Box component="svg" sx={styles.wheel(ring)} viewBox={RING_VIEW_BOX}>
            {ring.angles.map((angle) => (
              <path key={angle} d={ring.d} transform={`rotate(${angle})`} />
            ))}
          </Box>
        </Box>
      ))}
    </Box>
  );
}
