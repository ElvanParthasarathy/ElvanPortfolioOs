import React, { useMemo } from 'react';
import { createTheme, ThemeProvider, ScopedCssBaseline, alpha } from '@mui/material';

// ... (keep the palette Navil)

// Navil M3 Expressive Palette
const paletteNavil = {
  // Primary tonal
  primary: '#c9c5ff',        // primary80
  primaryContainer: '#2d2b6e', // primary30 (tonal container)
  onPrimary: '#1b1a4e',
  onPrimaryContainer: '#e5deff',

  // Secondary tonal
  secondary: '#c9c3dc',
  secondaryContainer: '#3e3852', // secondary30
  onSecondary: '#312c46',
  onSecondaryContainer: '#e5dff9',

  // Tertiary tonal
  tertiary: '#edb8c8',
  tertiaryContainer: '#5d3545', // tertiary30
  onTertiary: '#492532',
  onTertiaryContainer: '#ffd9e4',

  // Surfaces (M3 surface containers)
  surface: '#0f0d13',
  surfaceDim: '#0f0d13',
  surfaceBright: '#363438',
  surfaceContainerLowest: '#0a080e',
  surfaceContainerLow: '#1c1a1f',
  surfaceContainer: '#201e23',
  surfaceContainerHigh: '#2a282e',
  surfaceContainerHighest: '#353339',

  // On-surface
  onSurface: '#e6e1e6',
  onSurfaceVariant: '#c9c4cf',
  outline: '#938f99',
  outlineVariant: '#49454f',

  // Inverse
  inverseSurface: '#e6e1e6',
  inverseOnSurface: '#322f35',
  inversePrimary: '#5f5c99',

  // Error
  error: '#ffb4ab',
  errorContainer: '#93000a',
  onError: '#690005',
  onErrorContainer: '#ffdad6',

  // Success (custom)
  success: '#81c995',
  successContainer: '#1b5e20',

  // Scrim
  scrim: '#000000',
  shadow: '#000000',
};

const AdminThemeProvider = ({ children, darkMode = false }) => {
  const theme = useMemo(() => {
    const activePalette = darkMode ? {
      mode: 'dark',
      primary: {
        main: paletteNavil.primary,
        dark: paletteNavil.primaryContainer,
        contrastText: paletteNavil.onPrimary,
      },
      secondary: {
        main: paletteNavil.secondary,
        dark: paletteNavil.secondaryContainer,
        contrastText: paletteNavil.onSecondary,
      },
      error: {
        main: paletteNavil.error,
        dark: paletteNavil.errorContainer,
        contrastText: paletteNavil.onError,
      },
      success: {
        main: paletteNavil.success,
        dark: paletteNavil.successContainer,
      },
      warning: {
        main: '#fdd663',
      },
      background: {
        default: paletteNavil.surface,
        paper: paletteNavil.surfaceContainerLow,
      },
      text: {
        primary: paletteNavil.onSurface,
        secondary: paletteNavil.onSurfaceVariant,
        disabled: paletteNavil.outline,
      },
      divider: paletteNavil.outlineVariant,
      action: {
        hover: alpha(paletteNavil.onSurface, 0.08),
        selected: alpha(paletteNavil.primary, 0.12),
        focus: alpha(paletteNavil.primary, 0.12),
      },
    } : {
      mode: 'light',
      primary: {
        main: '#4f4b93',
        dark: '#383477',
        contrastText: '#ffffff',
      },
      secondary: {
        main: '#605b71',
        dark: '#484459',
        contrastText: '#ffffff',
      },
      error: {
        main: '#ba1a1a',
        dark: '#93000a',
        contrastText: '#ffffff',
      },
      success: {
        main: '#1b5e20',
        dark: '#0d3b13',
      },
      warning: {
        main: '#f9a825',
      },
      background: {
        default: '#fdf8ff',
        paper: '#f4eef7',
      },
      text: {
        primary: '#1c1b1f',
        secondary: '#49454f',
        disabled: '#1c1b1f61',
      },
      divider: '#cac4d0',
      action: {
        hover: 'rgba(28, 27, 31, 0.08)',
        selected: 'rgba(79, 75, 147, 0.12)',
        focus: 'rgba(79, 75, 147, 0.12)',
      },
    };

    return createTheme({
      palette: activePalette,
      shape: {
        borderRadius: 8,
      },
      typography: {
        fontFamily: '"Google Sans", "Inter", "Roboto", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        button: { textTransform: 'none', fontWeight: 600, letterSpacing: '0.02em' },
      },
      components: {
        MuiScopedCssBaseline: {
          styleOverrides: {
            root: {
              background: activePalette.background.default,
              color: activePalette.text.primary,
              height: '100%',
              width: '100%',
              scrollbarWidth: 'thin',
              scrollbarColor: `${activePalette.divider} transparent`,
              '&::-webkit-scrollbar': { width: 6 },
              '&::-webkit-scrollbar-track': { background: 'transparent' },
              '&::-webkit-scrollbar-thumb': {
                background: activePalette.divider,
                borderRadius: 3,
              },
            },
          },
        },
        MuiPaper: {
          defaultProps: { elevation: 0 },
          styleOverrides: {
            root: {
              backgroundImage: 'none',
              borderRadius: 12,
              border: 'none',
              transition: 'all 0.2s cubic-bezier(0.2, 0, 0, 1)',
            },
          },
        },
        MuiCard: {
          defaultProps: { elevation: 0 },
          styleOverrides: {
            root: {
              backgroundImage: 'none',
              borderRadius: 16,
              border: 'none',
              transition: 'all 0.3s cubic-bezier(0.2, 0, 0, 1)',
            },
          },
        },
        MuiButton: {
          defaultProps: {
            disableElevation: true,
            disableRipple: false,
          },
          styleOverrides: {
            root: {
              borderRadius: 24,
              padding: '8px 20px',
              fontWeight: 600,
              fontSize: '0.85rem',
              transition: 'all 0.2s cubic-bezier(0.2, 0, 0, 1)',
            },
            contained: {
              backgroundColor: activePalette.primary.main,
              color: activePalette.primary.contrastText,
              '&:hover': {
                backgroundColor: activePalette.primary.main, opacity: 0.85,
                boxShadow: `0 1px 3px rgba(0,0,0,0.3)`,
              },
            },
            outlined: {
              borderColor: activePalette.divider,
              color: activePalette.primary.main,
              '&:hover': {
                borderColor: activePalette.primary.main,
                backgroundColor: alpha(activePalette.primary.main, 0.08),
              },
            },
            sizeSmall: {
              padding: '6px 16px',
              fontSize: '0.8rem',
              borderRadius: 24,
            },
          },
        },
        MuiTextField: {
          defaultProps: {
            variant: 'filled',
            size: 'small',
            fullWidth: true,
          },
          styleOverrides: {
            root: {
              '& .MuiFilledInput-root': {
                borderRadius: 16,
                border: `1px solid transparent`,
                transition: 'all 0.2s cubic-bezier(0.2, 0, 0, 1)',
                backgroundColor: activePalette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.04)',
                '&:hover': {
                  backgroundColor: activePalette.mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)',
                },
                '&.Mui-focused': {
                  borderColor: activePalette.primary.main,
                  boxShadow: `0 0 0 2px ${alpha(activePalette.primary.main, 0.2)}`,
                  backgroundColor: activePalette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.04)',
                },
                '&::before, &::after': {
                  display: 'none',
                },
              },
            },
          },
        },
        MuiFilledInput: {
          styleOverrides: {
            root: {
              borderRadius: 16,
              '&::before, &::after': { display: 'none' },
            },
          },
        },
      },
    });
  }, [darkMode]);

  return (
    <ThemeProvider theme={theme}>
      <ScopedCssBaseline style={{ height: '100%', width: '100%' }}>
        {children}
      </ScopedCssBaseline>
    </ThemeProvider>
  );
};

export default AdminThemeProvider;
