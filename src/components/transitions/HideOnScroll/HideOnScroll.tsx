import Slide from '@mui/material/Slide';
import useScrollTrigger from '@mui/material/useScrollTrigger';
import type { ReactElement } from 'react';

interface HideOnScrollProps {
  readonly children: ReactElement<unknown>;
}

// TODO: Move this to component library
export default function HideOnScroll({ children }: HideOnScrollProps) {
  const trigger = useScrollTrigger({
  });

  return (
    <Slide
      appear={false}
      direction="down"
      in={!trigger}
    >
      {children}
    </Slide>
  );
}
