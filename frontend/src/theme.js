import { createTheme } from '@mui/material/styles';

// AIESEC colors
const aiesecBlue = '#037ef3';
const aiesecRed = '#F85A40';
const aiesecGreen = '#30C39E';
const aiesecYellow = '#FFC845';
const aiesecBackground = '#f5f7fa';

const theme = createTheme({
  palette: {
    primary: {
      main: aiesecBlue,
    },
    secondary: {
      main: aiesecRed,
    },
    success: {
      main: aiesecGreen,
    },
    warning: {
      main: aiesecYellow,
    },
    background: {
      default: aiesecBackground,
      paper: '#ffffff',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontWeight: 700,
    },
    h2: {
      fontWeight: 600,
    },
    h5: {
      fontWeight: 500,
    },
    h6: {
      fontWeight: 500,
    },
    button: {
      fontWeight: 500,
      textTransform: 'none',
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
        },
        contained: {
          boxShadow: 'none',
          '&:hover': {
            boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.05)',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 12,
        },
      },
    },
  },
});

export default theme;
