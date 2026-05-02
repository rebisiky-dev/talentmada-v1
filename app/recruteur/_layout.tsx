// app/(recruteur)/_layout.tsx
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Tabs, router, useNavigation } from 'expo-router';
import React from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { HapticTab } from '../../components/haptic-tab';
import { useAuth } from '../../src/context/AuthContext';

export default function RecruteurTabs() {

  const navigation = useNavigation();
  const { isLoggedIn, logout } = useAuth();

  const HeaderTitle = ({ title }: { title: string }) => (
    <View style={styles.headerTitleContainer}>
      <Text style={styles.headerText}>{title}</Text>
    </View>
  );

  return (
    <Tabs
      screenOptions={{
        headerShown: true,

        // 🔙 BACK BUTTON
        headerLeft: () => {
          try {
            if (navigation && navigation.canGoBack && navigation.canGoBack()) {
              return (
                <TouchableOpacity
                  onPress={() => navigation.goBack()}
                  style={{ marginLeft: 15 }}
                >
                  <Ionicons name="arrow-back" size={24} color="#0A2A52" />
                </TouchableOpacity>
              );
            }
          } catch (e) {}
          return null;
        },

        // 👤 LOGOUT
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

        headerStyle: {
          backgroundColor: '#ece3e3',
        },

        headerTintColor: '#0A2A52',
        headerShadowVisible: false,

        headerTitle: (props) => (
          <HeaderTitle title={props.children as string} />
        ),

        tabBarActiveTintColor: '#0A2A52',
        tabBarInactiveTintColor: '#94A3B8',
        tabBarButton: HapticTab,

        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
          marginBottom: 4,
        },

        tabBarItemStyle: {
          paddingVertical: 6,
        },

        tabBarHideOnKeyboard: true,

        // 🔥 IMPORTANT : éviter que le contenu soit caché
        sceneStyle: {
          paddingBottom: 90,
        },

        // 🚀 STYLE WHATSAPP FLOATING
        tabBarStyle: {
          position: 'absolute',
          left: 16,
          right: 16,
          bottom: Platform.OS === 'ios' ? 20 : 14, // 🔥 ICI TU AJUSTES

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
        name="candidatures"
        options={{
          title: 'Candidature reçu',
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
        name="dashboard"
        options={{
          title: 'Tableau de bord',
          href: null,
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? 'grid' : 'grid-outline'}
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
              name={focused ? 'business' : 'business-outline'}
              size={22}
              color={color}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="publier-offre"
        options={{
          title: 'Créer une offre',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? 'add-circle' : 'add-circle-outline'}
              size={22}
              color={color}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="chat-recruteur"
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

      {/* écrans cachés */}
      <Tabs.Screen name="mes-offres" options={{ href: null }} />
      <Tabs.Screen name="suite-creation-compte" options={{ href: null }} />
      <Tabs.Screen name="home" options={{ href: null }} />
      <Tabs.Screen name="chat-recruteur2" options={{ href: null }} />
      <Tabs.Screen name="message" options={{ href: null }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  headerTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerText: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 18,
  },
});