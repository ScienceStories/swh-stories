import CloseIcon from '@mui/icons-material/Close';
import SearchIcon from '@mui/icons-material/Search';
import Box from '@mui/material/Box';
import Dialog from '@mui/material/Dialog';
import Fade from '@mui/material/Fade';
import IconButton from '@mui/material/IconButton';
import InputBase from '@mui/material/InputBase';
import { observer } from 'mobx-react-lite';
import {
  type KeyboardEvent, useEffect, useId, useRef, useState,
} from 'react';
import { useNavigate } from 'react-router';
import { useLocale } from 'react-stories-api';

import useStore from '../../../hooks/useStore';
import type { ProgramListing } from '../../../types';
import styles, { TRANSITION_DURATION } from './SearchOverlay.styles';
import searchPrograms from './searchPrograms';

type SearchOverlayProps = {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  /** Once it has faded out: the header puts focus back. */
  readonly onExited: () => void;
};

/**
 * The site's search, opened from the header over frosted glass: every program by name, narrowed as
 * the reader types, and opened with a click or with the arrows and Enter.
 */
const SearchOverlay = observer(({ isOpen, onClose, onExited }: SearchOverlayProps) => {
  const { t } = useLocale();
  const { data, nav } = useStore();
  const navigate = useNavigate();
  const id = useId();
  const listRef = useRef<HTMLUListElement>(null);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const { data: programs, error } = data.programs;
  const results = searchPrograms(programs ?? [], query);
  const getOptionId = (index: number) => `${id}-option-${index}`;

  useEffect(() => {
    if (isOpen) {
      void data.loadPrograms();
    }
  }, [data, data.previewEnabled, isOpen]);

  const open = ({ collectionId, id: storyId }: ProgramListing) => {
    onClose();
    void navigate(`${nav.getCollectionPath(collectionId)}/${storyId}`);
  };
  const moveTo = (index: number) => {
    setActiveIndex(index);
    listRef.current?.children[index]?.scrollIntoView({ block: 'nearest' });
  };
  const handleChange = (value: string) => {
    setQuery(value);
    moveTo(0);
  };
  const handleKeyDown = (event: KeyboardEvent) => {
    if (!results.length || event.nativeEvent.isComposing) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      moveTo((activeIndex + step + results.length) % results.length);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      open(results[activeIndex]);
    }
  };

  const getMessage = () => {
    if (error) return t('search.error');
    if (!programs) return t('search.loading');
    return results.length ? null : t('search.empty').replace('{query}', query.trim());
  };
  const message = getMessage();

  return (
    <Dialog
      aria-label={t('search.title')}
      disableRestoreFocus
      fullWidth
      maxWidth={false}
      onClose={onClose}
      open={isOpen}
      slotProps={{
        backdrop: { sx: styles.backdrop },
        container: { sx: styles.container },
        paper: { elevation: 0, sx: styles.paper },
        transition: {
          onExited: () => {
            setQuery('');
            setActiveIndex(0);
            onExited();
          },
        },
      }}
      slots={{ transition: Fade }}
      transitionDuration={TRANSITION_DURATION}
    >
      <Box role="search" sx={styles.field}>
        <SearchIcon aria-hidden sx={styles.icon} />
        <InputBase
          autoFocus
          inputProps={{
            'aria-activedescendant': results.length ? getOptionId(activeIndex) : undefined,
            'aria-autocomplete': 'list',
            'aria-controls': `${id}-list`,
            'aria-expanded': results.length > 0,
            'aria-label': t('search.title'),
            enterKeyHint: 'go',
            role: 'combobox',
          }}
          onChange={(event) => handleChange(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={t('search.placeholder')}
          sx={styles.input}
          type="search"
          value={query}
        />
        <IconButton aria-label={t('search.close')} onClick={onClose} sx={styles.close}>
          <CloseIcon />
        </IconButton>
      </Box>
      <Box aria-live="polite">
        {message ? <Box component="p" sx={styles.message}>{message}</Box> : null}
      </Box>
      <Box
        ref={listRef}
        aria-label={t('search.title')}
        component="ul"
        id={`${id}-list`}
        role="listbox"
        sx={styles.list}
      >
        {results.map((program, index) => (
          <Box
            key={`${program.collectionId}-${program.id}`}
            aria-selected={index === activeIndex}
            component="li"
            id={getOptionId(index)}
            onClick={() => open(program)}
            onPointerMove={() => setActiveIndex(index)}
            role="option"
            sx={styles.option(index === activeIndex)}
          >
            {program.image ? (
              <Box alt="" component="img" loading="lazy" src={program.image} sx={styles.optionImage} />
            ) : (
              <Box aria-hidden component="span" sx={styles.optionImageBlank}>( )</Box>
            )}
            <Box component="span" sx={styles.optionText}>
              <Box component="span" sx={styles.optionLabel}>{program.label}</Box>
              <Box component="span" sx={styles.optionDescription}>{program.description}</Box>
            </Box>
            <Box component="span" sx={styles.optionCollection}>{program.collectionName}</Box>
          </Box>
        ))}
      </Box>
      <Box aria-hidden sx={styles.hints}>
        <span>
          <kbd>↑↓</kbd>
          {t('search.move')}
        </span>
        <span>
          <kbd>↵</kbd>
          {t('search.openStory')}
        </span>
        <span>
          <kbd>esc</kbd>
          {t('search.close')}
        </span>
      </Box>
    </Dialog>
  );
});

export default SearchOverlay;
