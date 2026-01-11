import { MD3LightTheme } from 'react-native-paper';

export const theme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#1A1A1A', // Jet Black for elegance
    onPrimary: '#FFFFFF',
    secondary: '#555555', // Charcoal
    tertiary: '#C0A062', // Muted Gold/Bronze for premium accent
    background: '#F9F9F9', // Off-white
    surface: '#FFFFFF',
    error: '#B00020',
    onSurface: '#1A1A1A',
    outline: '#E0E0E0',
  },
  roundness: 12, // Modern but not too playful
};

export const styles = {
  // Common utilities if needed
  shadow: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
};
