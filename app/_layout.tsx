import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { AuthProvider } from '../src/context/AuthContext';

/* Expo Router settings */
export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <AuthProvider>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <Stack screenOptions={{ headerShown: false }}>
          {/* Tabs principaux */}
          <Stack.Screen name="(tabs)" options={{ headerShown: false , title:'Accueil Talent Mada'}} />

          {/* Groupes par rôle */}
          <Stack.Screen name="admin" options={{ headerShown: false }} />
          <Stack.Screen name="recruteur" options={{ headerShown: false }} />
          <Stack.Screen name="candidat" options={{ headerShown: false }} />

          {/* Auth */}
          <Stack.Screen name="(auth)" options={{ headerShown: false }} />
          <Stack.Screen name="/login" options={{ headerShown: true,title:'Login' }} />
          <Stack.Screen name="/register-recruteur" options={{ headerShown: true,title:'Créer compte recruteur' }} />
          <Stack.Screen name="/register" options={{ headerShown: true,title:'Créer compte candidat' }} />
       
          {/* Modal */}
          <Stack.Screen
            name="modal"
            options={{ presentation: 'modal', title: 'Modal' }}
          />

        </Stack>

        <StatusBar style="auto" />
      </ThemeProvider>
    </AuthProvider>
  );
}
