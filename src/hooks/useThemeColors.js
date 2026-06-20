import { useAppContext } from '../context/AppContext';

export function useThemeColors() {
  const { darkMode } = useAppContext(); // Dependency to force re-render on theme change
  
  const getCssVar = (variable) => {
    if (typeof window === 'undefined') return '';
    return getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
  };

  // Provide fallbacks in case the CSS variable isn't parsed correctly yet during first render
  return {
    textPrimary: getCssVar('--theme-text-primary') || (darkMode ? '#FFFFFF' : '#0F153A'),
    textSecondary: getCssVar('--theme-text-secondary') || (darkMode ? '#BC92CD' : '#3C2C59'),
    border: getCssVar('--theme-border') || (darkMode ? '#5F3F96' : '#BC92CD'),
    surface: getCssVar('--theme-surface') || (darkMode ? '#3C2C59' : '#FFFFFF'),
    card: getCssVar('--theme-card') || (darkMode ? '#3C2C59' : '#FFFFFF'),
    primary: getCssVar('--theme-primary') || (darkMode ? '#BC92CD' : '#5F3F96'),
  };
}
