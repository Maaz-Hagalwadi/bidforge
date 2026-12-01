import { createContext, useCallback, useContext, useEffect, useState } from 'react';

type Theme = 'dark' | 'light';
interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (t: Theme) => void;
  /** Pages that are light-only register here while mounted; the saved theme is untouched. */
  acquireForcedLight: () => () => void;
}
const ThemeContext = createContext<ThemeContextType>({
  theme: 'light', toggleTheme: () => {}, setTheme: () => {}, acquireForcedLight: () => () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => (localStorage.getItem('theme') as Theme) ?? 'dark');
  const [forcedLight, setForcedLight] = useState(0);

  useEffect(() => { localStorage.setItem('theme', theme); }, [theme]);

  // Single place that decides the <html> class, so there's no effect-order race.
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark' && forcedLight === 0);
  }, [theme, forcedLight]);

  const acquireForcedLight = useCallback(() => {
    setForcedLight(n => n + 1);
    return () => setForcedLight(n => n - 1);
  }, []);

  const toggleTheme = () => setTheme(t => (t === 'dark' ? 'light' : 'dark'));
  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme, acquireForcedLight }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
