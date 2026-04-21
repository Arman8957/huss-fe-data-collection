
import { useEffect, useState } from 'react';
import { Redirect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { View, ActivityIndicator } from 'react-native';
import { useThemeColors } from '@/styles/commonStyles';

const SELECTED_PROGRAM_KEY = '@selected_program';
const AUTH_STATUS_KEY = '@auth_status';
const SPLASH_SHOWN_KEY = '@splash_shown';

export default function Index() {
  const colors = useThemeColors();
  const [loading, setLoading] = useState(true);
  const [hasSelectedProgram, setHasSelectedProgram] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [shouldShowSplash, setShouldShowSplash] = useState(false);

  useEffect(() => {
    checkInitialState();
  }, []);

  const checkInitialState = async () => {
    try {
      const [authStatus, selectedProgram, splashShown] = await Promise.all([
        AsyncStorage.getItem(AUTH_STATUS_KEY),
        AsyncStorage.getItem(SELECTED_PROGRAM_KEY),
        AsyncStorage.getItem(SPLASH_SHOWN_KEY),
      ]);

      console.log('Auth status:', authStatus);
      console.log('Selected program:', selectedProgram);
      console.log('Splash shown:', splashShown);

      // Show splash only on first app launch
      if (!splashShown) {
        await AsyncStorage.setItem(SPLASH_SHOWN_KEY, 'true');
        setShouldShowSplash(true);
      } else {
        setIsAuthenticated(!!authStatus);
        setHasSelectedProgram(!!selectedProgram);
      }
    } catch (error) {
      console.error('Error checking initial state:', error);
      setIsAuthenticated(false);
      setHasSelectedProgram(false);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  // Show splash screen on first launch
  if (shouldShowSplash) {
    return <Redirect href="/splash" />;
  }

  // If not authenticated, show auth screen
  if (!isAuthenticated) {
    return <Redirect href="/auth" />;
  }

  // If authenticated but no program selected, show program selection
  if (!hasSelectedProgram) {
    return <Redirect href="/program-selection" />;
  }

  // If authenticated and program selected, go to main app
  return <Redirect href="/(tabs)/today" />;
}
