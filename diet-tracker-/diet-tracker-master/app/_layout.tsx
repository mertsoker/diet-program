import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { useColorScheme as useDeviceColorScheme } from 'react-native';
import 'react-native-reanimated';

import { getUserProfile } from './utils/profile';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const deviceScheme = useDeviceColorScheme();
  const [theme, setTheme] = useState(deviceScheme);

  // Profildeki tema seçimini sürekli kontrol et
  useEffect(() => {
    const checkTheme = async () => {
      const profile = await getUserProfile();
      if (profile?.theme) {
        setTheme(profile.theme);
      }
    };
    checkTheme();
    
    // Uygulama her odaklandığında veya değiştiğinde kontrol etmesi için 
    // küçük bir interval ekleyebiliriz veya profil sayfasından dönünce tetiklenir
    const interval = setInterval(checkTheme, 1000); 
    return () => clearInterval(interval);
  }, []);

  const isDark = theme === 'dark';

  return (
    <ThemeProvider value={isDark ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Details' }} />
        <Stack.Screen name="profile" options={{ title: 'Profile Setup', presentation: 'card' }} />
      </Stack>
      <StatusBar style={isDark ? "light" : "dark"} />
    </ThemeProvider>
  );
}
