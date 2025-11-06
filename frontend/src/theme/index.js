import { createTheme } from '@mui/material/styles';
import { colors } from './colors';

export const getTheme = (mode) => createTheme({
  palette: {
    mode,
    primary: {
      main: colors[mode].primary.hex,
      light: mode === 'light' ? '#4d6b99' : '#2a3d5c',
      dark: mode === 'light' ? '#001a33' : '#000d1a',
      contrastText: '#ffffff'
    },
    secondary: {
      main: colors[mode].secondary.hex,
      light: mode === 'light' ? '#e6c84d' : '#ffed4d',
      dark: mode === 'light' ? '#a0862b' : '#ccae00',
      contrastText: '#ffffff'
    },
    background: mode === 'light'
      ? { default: colors.light.background.hex, paper: colors.light.surface.hex }
      : { default: colors.dark.background.hex, paper: colors.dark.surface.hex },
    text: mode === 'light'
      ? { primary: colors.light.text.hex, secondary: colors.light.neutral.hex }
      : { primary: colors.dark.text.hex, secondary: colors.dark.neutral.hex },
    success: { main: '#48bb78', light: '#68d391', dark: '#38a169' },
    error: { main: colors[mode].error.hex, light: '#fc8181', dark: '#e53e3e' },
    warning: { main: '#ed8936', light: '#f6ad55', dark: '#dd6b20' },
    info: { main: '#4299e1', light: '#63b3ed', dark: '#3182ce' },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    fontSize: 13, // Reduced base font size
    h1: { fontSize: '2.25rem', fontWeight: 600, lineHeight: 1.2 },
    h2: { fontSize: '1.875rem', fontWeight: 600, lineHeight: 1.3 },
    h3: { fontSize: '1.5rem', fontWeight: 600, lineHeight: 1.4 },
    h4: { fontSize: '1.375rem', fontWeight: 600, lineHeight: 1.4 },
    h5: { fontSize: '1.125rem', fontWeight: 600, lineHeight: 1.5 },
    h6: { fontSize: '0.9375rem', fontWeight: 600, lineHeight: 1.6 },
    subtitle1: { fontSize: '0.9375rem', fontWeight: 500, lineHeight: 1.75 },
    subtitle2: { fontSize: '0.8125rem', fontWeight: 500, lineHeight: 1.57 },
    body1: { fontSize: '0.9375rem', lineHeight: 1.5 },
    body2: { fontSize: '0.8125rem', lineHeight: 1.43 },
    button: { textTransform: 'none', fontWeight: 500 },
  },
  shape: {
    borderRadius: 8,
  },
  shadows: [
    'none',
    '0px 2px 4px rgba(0,0,0,0.05)',
    '0px 4px 8px rgba(0,0,0,0.08)',
    '0px 8px 16px rgba(0,0,0,0.1)',
    '0px 12px 24px rgba(0,0,0,0.12)',
    '0px 16px 32px rgba(0,0,0,0.14)',
    '0px 20px 40px rgba(0,0,0,0.16)',
    '0px 24px 48px rgba(0,0,0,0.18)',
    '0px 2px 4px rgba(0,0,0,0.05)',
    '0px 4px 8px rgba(0,0,0,0.08)',
    '0px 8px 16px rgba(0,0,0,0.1)',
    '0px 12px 24px rgba(0,0,0,0.12)',
    '0px 16px 32px rgba(0,0,0,0.14)',
    '0px 20px 40px rgba(0,0,0,0.16)',
    '0px 24px 48px rgba(0,0,0,0.18)',
    '0px 2px 4px rgba(0,0,0,0.05)',
    '0px 4px 8px rgba(0,0,0,0.08)',
    '0px 8px 16px rgba(0,0,0,0.1)',
    '0px 12px 24px rgba(0,0,0,0.12)',
    '0px 16px 32px rgba(0,0,0,0.14)',
    '0px 20px 40px rgba(0,0,0,0.16)',
    '0px 24px 48px rgba(0,0,0,0.18)',
    '0px 2px 4px rgba(0,0,0,0.05)',
    '0px 4px 8px rgba(0,0,0,0.08)',
    '0px 8px 16px rgba(0,0,0,0.1)',
  ],
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          scrollbarWidth: 'thin',
          '&::-webkit-scrollbar': {
            width: '12px',
            height: '12px',
          },
          '&::-webkit-scrollbar-track': {
            background: `rgba(${colors[mode].primary.rgb}, 0.1)`,
            borderRadius: '10px',
          },
          '&::-webkit-scrollbar-thumb': {
            background: `linear-gradient(135deg, ${colors[mode].primary.hex} 0%, ${colors[mode].secondary.hex} 100%)`,
            borderRadius: '10px',
            border: `2px solid rgba(${colors[mode].primary.rgb}, 0.1)`,
            transition: 'all 0.3s ease',
          },
          '&::-webkit-scrollbar-thumb:hover': {
            background: `linear-gradient(135deg, ${colors[mode].secondary.hex} 0%, ${colors[mode].primary.hex} 100%)`,
            transform: 'scale(1.1)',
          },
          '&::-webkit-scrollbar-corner': {
            background: `rgba(${colors[mode].primary.rgb}, 0.1)`,
            borderRadius: '10px',
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          padding: '8px 20px',
          fontWeight: 500,
          boxShadow: 'none',
          outline: 'none',
          transition: 'all 0.3s ease',
          '&:hover': {
            boxShadow: `0px 4px 8px rgba(${colors[mode].primary.rgb}, 0.3)`,
            transform: 'translateY(-1px)',
          },
        },
        contained: {
          backgroundColor: mode === 'light' ? '#F8BBD9' : colors[mode].primary.hex, // Lighter pink in light mode
          color: '#FFFFFF', // White text
          border: 'none',
          '&:hover': {
            backgroundColor: mode === 'light' ? '#F48FB1' : colors[mode].secondary.hex, // Slightly darker on hover in light mode
            boxShadow: `0px 6px 12px rgba(${colors[mode].primary.rgb}, 0.4)`,
          },
          '&:focus': {
            outline: 'none',
            boxShadow: `0px 0px 0px 2px rgba(${colors[mode].primary.rgb}, 0.3)`,
          },
        },
        outlined: {
          background: 'transparent',
          borderColor: mode === 'dark' ? '#B0BEC5' : `rgba(${colors[mode].accent.rgb}, 0.3)`,
          color: mode === 'dark' ? '#E0E0E0' : colors[mode].primary.hex,
          '&:hover': {
            background: 'transparent',
            borderColor: colors[mode].primary.hex,
            color: mode === 'dark' ? '#FFFFFF' : colors[mode].primary.hex,
          },
          '&:focus': {
            outline: 'none',
            boxShadow: `0px 0px 0px 2px rgba(${colors[mode].primary.rgb}, 0.3)`,
          },
        },
        text: {
          background: 'transparent',
          color: mode === 'dark' ? '#E0E0E0' : colors[mode].primary.hex,
          '&:hover': {
            background: 'transparent',
            color: mode === 'dark' ? '#FFFFFF' : colors[mode].secondary.hex,
          },
          '&:focus': {
            outline: 'none',
            boxShadow: `0px 0px 0px 2px rgba(${colors[mode].primary.rgb}, 0.3)`,
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: `0px 2px 8px rgba(${colors[mode].primary.rgb}, 0.1)`,
          border: `1px solid rgba(${colors[mode].accent.rgb}, 0.1)`,
          transition: 'all 0.3s ease',
          '&:hover': {
            boxShadow: `0px 8px 24px rgba(${colors[mode].primary.rgb}, 0.15)`,
            transform: 'translateY(-2px)',
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          background: mode === 'light'
            ? `linear-gradient(135deg, rgba(${colors.light.surface.rgb},0.9) 0%, rgba(${colors.light.surface.rgb},0.7) 100%)`
            : `linear-gradient(135deg, rgba(${colors.dark.surface.rgb},0.9) 0%, rgba(${colors.dark.surface.rgb},0.7) 100%)`,
          backdropFilter: 'blur(20px)',
          border: `1px solid rgba(${colors[mode].accent.rgb}, 0.1)`,
        },
        elevation1: {
          boxShadow: `0px 2px 8px rgba(${colors[mode].primary.rgb}, 0.1)`,
        },
        elevation2: {
          boxShadow: `0px 4px 16px rgba(${colors[mode].primary.rgb}, 0.15)`,
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 8,
            transition: 'all 0.3s ease',
            '&:hover': {
              '& .MuiOutlinedInput-notchedOutline': {
                borderColor: `rgba(${colors[mode].primary.rgb}, 0.5)`,
              },
            },
            '&.Mui-focused': {
              '& .MuiOutlinedInput-notchedOutline': {
                borderColor: colors[mode].primary.hex,
                borderWidth: '2px',
              },
            },
          },
        },
      },
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          background: `linear-gradient(135deg, rgba(${colors[mode].primary.rgb}, 0.1) 0%, rgba(${colors[mode].secondary.rgb}, 0.05) 100%)`,
          '& .MuiTableCell-head': {
            fontWeight: 600,
            color: colors[mode].text.hex,
            borderBottom: `1px solid rgba(${colors[mode].accent.rgb}, 0.2)`,
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          fontWeight: 500,
          transition: 'all 0.3s ease',
          background: 'transparent',
          border: `1px solid ${colors[mode].primary.hex}`,
          color: colors[mode].primary.hex,
        },
        colorPrimary: {
          background: 'transparent',
          border: `1px solid ${colors[mode].primary.hex}`,
          color: colors[mode].primary.hex,
          '&:hover': {
            background: colors[mode].primary.hex,
            color: 'white',
          },
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          background: mode === 'light'
            ? `linear-gradient(135deg, rgba(${colors.light.surface.rgb},0.9) 0%, rgba(${colors.light.surface.rgb},0.8) 100%)`
            : `linear-gradient(135deg, rgba(${colors.dark.surface.rgb},0.9) 0%, rgba(${colors.dark.surface.rgb},0.8) 100%)`,
          backdropFilter: 'blur(20px)',
          borderBottom: `1px solid rgba(${colors[mode].accent.rgb}, 0.1)`,
          boxShadow: `0px 2px 8px rgba(${colors[mode].primary.rgb}, 0.1)`,
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          background: mode === 'light'
            ? `linear-gradient(195deg, ${colors.light.surface.hex} 0%, ${colors.light.background.hex} 50%, ${colors.light.surface.hex} 100%)`
            : `linear-gradient(195deg, ${colors.dark.surface.hex} 0%, #2d2d2d 50%, ${colors.dark.surface.hex} 100%)`,
          borderRight: `1px solid rgba(${colors[mode].accent.rgb}, 0.1)`,
          boxShadow: mode === 'light'
            ? `4px 0 20px rgba(${colors.light.primary.rgb}, 0.08)`
            : '4px 0 20px rgba(0,0,0,0.3)',
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        root: {
          background: 'transparent',
          border: 'none',
          '& .MuiTabs-indicator': {
            background: `linear-gradient(135deg, ${colors[mode].primary.hex} 0%, ${colors[mode].secondary.hex} 100%)`,
            height: '3px',
          },
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          background: 'transparent',
          border: 'none',
          textTransform: 'none',
          fontWeight: 500,
          transition: 'all 0.3s ease',
          '&:hover': {
            background: 'transparent',
            color: colors[mode].primary.hex,
          },
          '&.Mui-selected': {
            background: 'transparent',
            color: colors[mode].primary.hex,
            fontWeight: 600,
          },
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          transition: 'all 0.3s ease',
          background: 'transparent',
          '&:hover': {
            background: 'transparent',
            color: colors[mode].secondary.hex,
            transform: 'scale(1.05)',
          }, 
          '&:focus': {
            outline: 'none',  
          },
        },
      },
    },
  },
});
