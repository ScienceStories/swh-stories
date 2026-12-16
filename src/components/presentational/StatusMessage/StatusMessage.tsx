import Box from '@mui/material/Box';

import styles from './StatusMessage.styles';

interface Props {
  readonly message: string;
}

/** A line in place of content that couldn't be shown, where the rest of the page still can. */
export default function StatusMessage({ message }: Props) {
  return <Box component="p" role="status" sx={styles.root}>{message}</Box>;
}
