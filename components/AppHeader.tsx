import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useAuth } from '../src/context/AuthContext';
import { router } from 'expo-router';

export function AppHeader({ title }: { title: string }) {
  const { isLoggedIn, user, logout } = useAuth();

  return (
    <View style={styles.header}>
      <Text style={styles.title}>{title}</Text>
      <TouchableOpacity onPress={() => (isLoggedIn ? logout() : router.push('/(auth)/login'))}>
        <Text style={styles.button}>{isLoggedIn ? 'Déconnexion' : 'Connexion'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 15, backgroundColor: '#fff' },
  title: { fontSize: 18, fontWeight: 'bold' },
  button: { fontSize: 16, color: '#5A2D0C', fontWeight: 'bold' },
});
