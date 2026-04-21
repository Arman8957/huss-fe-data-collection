
import { StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { useWorkoutStorage } from '@/hooks/useWorkoutStorage';

// Light mode colors
export const lightColors = {
  background: '#f5f7fa',
  text: '#1a1a2e',
  textSecondary: '#6b7280',
  primary: '#6366f1',
  secondary: '#8b5cf6',
  accent: '#f59e0b',
  card: '#ffffff',
  highlight: '#fef3c7',
  border: '#e5e7eb',
  success: '#10b981',
  error: '#ef4444',
  warning: '#f59e0b',
  
  // BFR specific colors
  bfrPrimary: '#3b82f6',
  bfrSecondary: '#60a5fa',
  bfrAccent: '#ec4899',
  bfrSuccess: '#10b981',
  bfrWarning: '#f59e0b',
  bfrDanger: '#ef4444',
  
  // Activation color
  activationColor: '#10b981',
  
  // Goal type colors
  hypertrophy: '#8b5cf6',
  conditioning: '#3b82f6',
  deload: '#10b981',
  rehab: '#f59e0b',
  
  // Focus area colors
  upper: '#6366f1',
  lower: '#ec4899',
  fullBody: '#8b5cf6',
};

// Dark mode colors
export const darkColors = {
  background: '#0f0f1e',
  text: '#f5f7fa',
  textSecondary: '#9ca3af',
  primary: '#818cf8',
  secondary: '#a78bfa',
  accent: '#fbbf24',
  card: '#1a1a2e',
  highlight: '#3f3f46',
  border: '#374151',
  success: '#34d399',
  error: '#f87171',
  warning: '#fbbf24',
  
  // BFR specific colors
  bfrPrimary: '#60a5fa',
  bfrSecondary: '#93c5fd',
  bfrAccent: '#f472b6',
  bfrSuccess: '#34d399',
  bfrWarning: '#fbbf24',
  bfrDanger: '#f87171',
  
  // Activation color
  activationColor: '#34d399',
  
  // Goal type colors
  hypertrophy: '#a78bfa',
  conditioning: '#60a5fa',
  deload: '#34d399',
  rehab: '#fbbf24',
  
  // Focus area colors
  upper: '#818cf8',
  lower: '#f472b6',
  fullBody: '#a78bfa',
};

// Hook to get current theme colors based on user preference
export function useThemeColors() {
  const { isDarkMode } = useWorkoutStorage();
  return isDarkMode ? darkColors : lightColors;
}

// Default to light colors for backward compatibility
export const colors = lightColors;

export const buttonStyles = StyleSheet.create({
  instructionsButton: {
    backgroundColor: colors.primary,
    alignSelf: 'center',
    width: '100%',
  },
  backButton: {
    backgroundColor: colors.secondary,
    alignSelf: 'center',
    width: '100%',
  },
});

export const commonStyles = StyleSheet.create({
  wrapper: {
    backgroundColor: colors.background,
    width: '100%',
    height: '100%',
  },
  container: {
    flex: 1,
    backgroundColor: colors.background,
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    maxWidth: 800,
    width: '100%',
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
    color: colors.text,
    marginBottom: 10
  },
  text: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.text,
    marginBottom: 8,
    lineHeight: 24,
    textAlign: 'center',
  },
  section: {
    width: '100%',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  buttonContainer: {
    width: '100%',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  card: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 10,
    padding: 16,
    marginVertical: 8,
    width: '100%',
    boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
    elevation: 2,
  },
  icon: {
    width: 60,
    height: 60,
    tintColor: colors.primary,
  },
});
