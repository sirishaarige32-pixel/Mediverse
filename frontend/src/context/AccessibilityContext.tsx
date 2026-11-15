import React, { createContext, useContext, useState, useEffect } from 'react';

export type FontSize = 'normal' | 'large' | 'xlarge';
export type ThemeMode = 'dark' | 'light';

interface AccessibilityContextType {
  fontSize: FontSize;
  setFontSize: (size: FontSize) => void;
  cycleFontSize: () => void;
  highContrast: boolean;
  toggleHighContrast: () => void;
  theme: ThemeMode;
  toggleTheme: () => void;
}

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined);

export const AccessibilityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [fontSize, setFontSizeState] = useState<FontSize>(() => {
    return (localStorage.getItem('mv_fontsize') as FontSize) || 'normal';
  });

  const [highContrast, setHighContrastState] = useState<boolean>(() => {
    return localStorage.getItem('mv_highcontrast') === 'true';
  });

  const [theme, setThemeState] = useState<ThemeMode>(() => {
    return (localStorage.getItem('mv_theme') as ThemeMode) || 'dark';
  });

  const setFontSize = (size: FontSize) => {
    setFontSizeState(size);
    localStorage.setItem('mv_fontsize', size);
    const scale = size === 'large' ? '1.1' : size === 'xlarge' ? '1.2' : '1';
    document.documentElement.style.setProperty('--font-scale', scale);
  };

  const cycleFontSize = () => {
    if (fontSize === 'normal') setFontSize('large');
    else if (fontSize === 'large') setFontSize('xlarge');
    else setFontSize('normal');
  };

  const toggleHighContrast = () => {
    setHighContrastState((prev) => {
      const next = !prev;
      localStorage.setItem('mv_highcontrast', String(next));
      if (next) {
        document.body.classList.add('high-contrast');
      } else {
        document.body.classList.remove('high-contrast');
      }
      return next;
    });
  };

  const toggleTheme = () => {
    setThemeState((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      localStorage.setItem('mv_theme', next);
      if (next === 'light') {
        document.documentElement.classList.add('light-mode');
      } else {
        document.documentElement.classList.remove('light-mode');
      }
      return next;
    });
  };

  useEffect(() => {
    const scale = fontSize === 'large' ? '1.1' : fontSize === 'xlarge' ? '1.2' : '1';
    document.documentElement.style.setProperty('--font-scale', scale);
    if (highContrast) {
      document.body.classList.add('high-contrast');
    }
  }, [fontSize, highContrast]);

  return (
    <AccessibilityContext.Provider
      value={{
        fontSize,
        setFontSize,
        cycleFontSize,
        highContrast,
        toggleHighContrast,
        theme,
        toggleTheme,
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
};

export const useAccessibility = (): AccessibilityContextType => {
  const context = useContext(AccessibilityContext);
  if (!context) {
    throw new Error('useAccessibility must be used within AccessibilityProvider');
  }
  return context;
};
