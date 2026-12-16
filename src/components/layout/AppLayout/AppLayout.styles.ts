const styles = {
  main: {
    display: 'flex',
    flexDirection: 'column',
    flexGrow: 1,
    minWidth: 0,
  },
  root: {
    display: 'flex',
    flexDirection: 'column',
    minHeight: '100vh',

    a: {
      '&:not(.MuiButton-root)': {
        color: 'primary.main',
      },
    },
  },
};

export default styles;
