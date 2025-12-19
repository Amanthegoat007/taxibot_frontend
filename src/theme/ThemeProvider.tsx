import {
  MantineProvider,
  createTheme,
  ColorSchemeScript,
} from '@mantine/core';
import { createContext, useContext, useMemo, useState } from 'react';

export type AccentPalette = 'violet' | 'blue' | 'green' | 'amber';

const PALETTES: Record<
  AccentPalette,
  {
    primaryColor: string;
  }
> = {
  violet: { primaryColor: 'violet' },
  blue: { primaryColor: 'blue' },
  green: { primaryColor: 'teal' },
  amber: { primaryColor: 'orange' },
};

interface ThemeContextValue {
  palette: AccentPalette;
  setPalette: (p: AccentPalette) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function AppThemeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [palette, setPalette] = useState<AccentPalette>('violet');

  const theme = useMemo(
    () =>
      createTheme({
        primaryColor: PALETTES[palette].primaryColor,
        defaultRadius: 'md',
        fontFamily: 'Inter, system-ui, sans-serif',
      }),
    [palette]
  );

  return (
    <ThemeContext.Provider value={{ palette, setPalette }}>
      <ColorSchemeScript defaultColorScheme="auto" />
      <MantineProvider theme={theme} defaultColorScheme="auto">
        {children}
      </MantineProvider>
    </ThemeContext.Provider>
  );
}

export function useAppTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useAppTheme must be used inside AppThemeProvider');
  }
  return ctx;
}
