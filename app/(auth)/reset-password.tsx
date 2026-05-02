import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import axios from 'axios';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';

export default function ResetPasswordScreen() {
  const { email, token } = useLocalSearchParams<{
    email: string;
    token: string;
  }>();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [checking, setChecking] = useState(true);
  const [loading, setLoading] = useState(false);
  const [linkValid, setLinkValid] = useState(false);

  useEffect(() => {
    const validateLink = async () => {
      if (!email || !token) {
        setChecking(false);
        setLinkValid(false);
        return;
      }

      try {
        const response = await axios.get('https://talentmada.com/api/reset-password.php', {
          params: { email, token },
        });

        setLinkValid(!!response.data.success);
      } catch (error: any) {
        setLinkValid(false);
      } finally {
        setChecking(false);
      }
    };

    validateLink();
  }, [email, token]);

  const handleResetPassword = async () => {
    if (!newPassword || !confirmPassword) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs');
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert('Erreur', 'Les mots de passe ne correspondent pas');
      return;
    }

    if (newPassword.length < 6) {
      Alert.alert('Erreur', 'Le mot de passe doit contenir au moins 6 caractères');
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post('https://talentmada.com/api/reset-password.php', {
        email,
        token,
        new_password: newPassword,
        confirm_password: confirmPassword,
      });

      if (response.data.success) {
        Alert.alert('Succès', response.data.message || 'Mot de passe réinitialisé avec succès', [
          {
            text: 'OK',
            onPress: () => router.replace('/(auth)/login'),
          },
        ]);
      } else {
        Alert.alert('Erreur', response.data.message || 'Impossible de réinitialiser le mot de passe');
      }
    } catch (error: any) {
      const msg = error?.response?.data?.message || 'Impossible de contacter le serveur';
      Alert.alert('Erreur', msg);
    } finally {
      setLoading(false);
    }
  };

  if (checking) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#111827" />
          <Text style={styles.infoText}>Vérification du lien...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!linkValid) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          <View style={styles.card}>
            <Text style={styles.title}>Lien invalide</Text>
            <Text style={styles.subtitle}>
              Ce lien est invalide ou a expiré.
            </Text>

            <TouchableOpacity
              style={styles.button}
              onPress={() => router.replace('/(auth)/forgot-password')}
            >
              <Text style={styles.buttonText}>Demander un nouveau lien</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.card}>
          <Text style={styles.title}>Nouveau mot de passe</Text>
          <Text style={styles.subtitle}>
            Entrez votre nouveau mot de passe pour continuer.
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Nouveau mot de passe"
            placeholderTextColor="#94A3B8"
            secureTextEntry
            value={newPassword}
            onChangeText={setNewPassword}
          />

          <TextInput
            style={styles.input}
            placeholder="Confirmer le mot de passe"
            placeholderTextColor="#94A3B8"
            secureTextEntry
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleResetPassword}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>Réinitialiser</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 26,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOpacity: 0.04,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 22,
    color: '#64748B',
    marginBottom: 18,
  },
  input: {
    height: 54,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    marginBottom: 12,
    color: '#0F172A',
    fontSize: 15,
  },
  button: {
    height: 54,
    borderRadius: 16,
    backgroundColor: '#111827',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  infoText: {
    marginTop: 12,
    color: '#64748B',
    fontSize: 14,
  },
});