// app/(admin)/_layout.tsx
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Tabs, router } from 'expo-router';
import React from 'react';
import { Platform, TouchableOpacity } from 'react-native';

import { HapticTab } from '../../components/haptic-tab';
import { Colors } from '../../constants/theme';
import { useColorScheme } from '../../hooks/use-color-scheme';
import { useAuth } from '../../src/context/AuthContext';

export default function AdminTabs() {
  const colorScheme = useColorScheme();
  const { isLoggedIn, logout } = useAuth();

  return (
    <Tabs
      screenOptions={{
        headerShown: true,

        /* 🎨 HEADER ADMIN */
        headerStyle: {
          backgroundColor: '#0A2A52',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: 'bold',
        },

        /* 🔙 BACK BUTTON */
        headerLeft: () => (
          <TouchableOpacity
            onPress={() => router.back()}
            style={{ marginLeft: 15 }}
          >
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
        ),

        /* 👤 LOGOUT */
        headerRight: () => (
          <TouchableOpacity
            onPress={async () => {
              if (isLoggedIn) {
                logout();
                await AsyncStorage.removeItem('@user');
                router.replace('/(auth)/login');
              } else {
                router.push('/(auth)/login');
              }
            }}
            style={{ marginRight: 15 }}
          >
            <Ionicons name="log-out-outline" size={24} color="#EF4444" />
          </TouchableOpacity>
        ),

        /* 🔥 TABS STYLE */
        tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
        tabBarInactiveTintColor: Colors[colorScheme ?? 'light'].tabIconDefault,
        tabBarButton: HapticTab,

        // 🔥 ÉVITER CONTENU CACHÉ
        sceneStyle: {
          paddingBottom: 90,
        },

        // 🚀 STYLE WHATSAPP FLOATING
        tabBarStyle: {
          position: 'absolute',
          left: 16,
          right: 16,
          bottom: Platform.OS === 'ios' ? 50 : 40, // 🔥 ICI TU AJUSTES

          height: 68,
          borderRadius: 24,

          backgroundColor: '#FFFFFF',
          borderTopWidth: 0,

          // 🌑 OMBRE
          shadowColor: '#000',
          shadowOpacity: 0.08,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 6 },
          elevation: 10,
        },
      }}
    >
      <Tabs.Screen
        name="dashboard"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color }) => (
            <Ionicons name="speedometer" size={24} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="users"
        options={{
          title: 'Utilisateurs',
          tabBarIcon: ({ color }) => (
            <Ionicons name="people-outline" size={24} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="offres"
        options={{
          title: 'Offres',
          tabBarIcon: ({ color }) => (
            <Ionicons name="briefcase-outline" size={24} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="candidatures"
        options={{
          title: 'Candidatures',
          tabBarIcon: ({ color }) => (
            <Ionicons name="document-text-outline" size={24} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="settings"
        options={{
          title: 'Paramètres',
          href: null,
          tabBarIcon: ({ color }) => (
            <Ionicons name="settings-outline" size={24} color={color} />
          ),
        }}
      />

      <Tabs.Screen name="plans" options={{ href: null }} />
      <Tabs.Screen name="payments" options={{ href: null }} />

      <Tabs.Screen
        name="add_guide"
        options={{
          title: 'Guides',
          tabBarIcon: ({ color }) => (
            <Ionicons name="book-outline" size={24} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}