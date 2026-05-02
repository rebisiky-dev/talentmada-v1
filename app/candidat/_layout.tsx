// app/(candidat)/_layout.tsx
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, Tabs, useNavigation } from 'expo-router';
import React from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { HapticTab } from '../../components/haptic-tab';
import { useAuth } from '../../src/context/AuthContext';

export default function CandidatTabs() {
  const navigation = useNavigation();
  const { isLoggedIn, logout } = useAuth();

  return (
    <Tabs
      screenOptions={{
        headerShown: true,

        // 🔙 BACK BUTTON
        headerLeft: () =>
          navigation.canGoBack() ? (
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={{ marginLeft: 15 }}
            >
              <Ionicons name="arrow-back" size={24} color="#0F172A" />
            </TouchableOpacity>
          ) : null,

        // 👤 USER / LOGOUT
        headerRight: () => (
          <View style={{ flexDirection: 'row', alignItems: 'center', marginRight: 10 }}>
            
            {/* 🔵 BOUTON S'ABONNER */}
            <TouchableOpacity
              onPress={() => router.push('/candidat/abonnement')}
              activeOpacity={0.8}
              style={{
                backgroundColor: '#0A66C2',
                paddingHorizontal: 12,
                paddingVertical: 6,
                borderRadius: 20,
                marginRight: 12,
              }}
            >
              <Text style={{ color: '#fff', fontWeight: '700', fontSize: 13 }}>
                S’abonner
              </Text>
            </TouchableOpacity>

            {/* 🔴 LOGOUT */}
            <TouchableOpacity
              onPress={() => {
                if (isLoggedIn) {
                  logout();
                  AsyncStorage.removeItem('@user');
                } else {
                  router.push('/(auth)/login');
                }
              }}
            >
              <Ionicons name="log-out-outline" size={24} color="#EF4444" />
            </TouchableOpacity>
          </View>
        ),

        tabBarHideOnKeyboard: true,
        tabBarActiveTintColor: '#0F172A',
        tabBarInactiveTintColor: '#94A3B8',
        tabBarButton: HapticTab,

        tabBarLabelStyle: styles.tabBarLabel,
        tabBarItemStyle: styles.tabBarItem,
        tabBarIconStyle: styles.tabBarIcon,

        // 🔥 IMPORTANT : éviter contenu caché
        sceneStyle: {
          backgroundColor: '#F8FAFC',
          paddingBottom: 90,
        },

        // 🚀 TAB BAR STYLE WHATSAPP
        tabBarStyle: {
          position: 'absolute',
          left: 16,
          right: 16,
          bottom: Platform.OS === 'ios' ? 50 : 40,
          height: 68,
          borderRadius: 24,

          backgroundColor: '#FFFFFF',
          borderTopWidth: 0,

          // 🌑 SHADOW
          shadowColor: '#000',
          shadowOpacity: 0.08,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 6 },
          elevation: 10,
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: 'Accueil',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? 'home' : 'home-outline'}
              size={22}
              color={color}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="chat"
        options={{
          title: 'Messages',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? 'chatbubble' : 'chatbubble-outline'}
              size={22}
              color={color}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="candidatures"
        options={{
          title: 'Candidatures',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? 'briefcase' : 'briefcase-outline'}
              size={22}
              color={color}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profil',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? 'person' : 'person-outline'}
              size={22}
              color={color}
            />
          ),
        }}
      />

      {/* écrans masqués */}
      <Tabs.Screen name="dashboard" options={{ href: null }} />
      <Tabs.Screen name="dossiers" options={{ href: null }} />
      <Tabs.Screen name="mes-cv" options={{ href: null }} />
      <Tabs.Screen name="mes-infos" options={{ href: null }} />
      <Tabs.Screen name="favoris" options={{ href: null }} />
      <Tabs.Screen name="modifier-mot-de-passe" options={{ href: null }} />
      <Tabs.Screen name="postuler" options={{ href: null }} />
      <Tabs.Screen name="guide" options={{ href: null }} />
      <Tabs.Screen name="messages" options={{ href: null }} />
      <Tabs.Screen name="chat2" options={{ href: null }} />
      <Tabs.Screen name="abonnement" options={{ href: null }} />
      <Tabs.Screen name="paiement-success" options={{ href: null }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBarItem: {
    paddingVertical: 6,
  },
  tabBarIcon: {
    marginTop: 2,
  },
  tabBarLabel: {
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 4,
  },
});