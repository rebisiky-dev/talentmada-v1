// app/(tabs)/_layout.tsx
import { Tabs } from 'expo-router';
import React from 'react';
import { Ionicons } from '@expo/vector-icons';

import { HapticTab } from '@/components/haptic-tab';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function TabLayout() {
  const colorScheme = useColorScheme();

  // Écrans où on veut masquer le menu
  const hideTabBarScreens = ['index']; // ici Accueil
  const hideHeaderScreens = ['index']; // ici Accueil

  return (
    <Tabs
      screenOptions={({ route }) => ({
        tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
        tabBarInactiveTintColor: Colors[colorScheme ?? 'light'].tabIconDefault,
        headerShown: !hideHeaderScreens.includes(route.name),
        tabBarButton: HapticTab,
        // 🔹 Masque le TabBar uniquement sur certains écrans
        tabBarStyle: hideTabBarScreens.includes(route.name)
          ? { display: 'none' }
          : undefined,
      })}
    >
      {/* Accueil */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Accueil',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="house.fill" color={color} />,
          headerShown: false, // Masque le header pour ce screen
        }}
      />

      {/* Offres d'emploi */}
      <Tabs.Screen
        name="offres"
        options={{
          title: 'Offres',
          tabBarIcon: ({ color }) => <Ionicons size={28} name="briefcase" color={color} />,
        }}
      />

      {/* Guide de projet */}
      <Tabs.Screen
        name="guide"
        options={{
          title: 'Guide de projet',
          tabBarIcon: ({ color }) => <Ionicons size={28} name="book" color={color} />,
        }}
      />

      {/* Recruteur */}
      {/*
      <Tabs.Screen
        name="recruteur"
        options={{
          title: 'Recruteur',
          tabBarIcon: ({ color }) => <Ionicons name="people-outline" size={26} color={color} />,
        }}
      />
      */}
      
    </Tabs>
  );
}
