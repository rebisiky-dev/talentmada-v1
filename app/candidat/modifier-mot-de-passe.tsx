import React, { useState } from 'react';
import {
  Alert,
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useAuth } from '../../src/context/AuthContext';

const API_CHANGE_PASSWORD = 'https://talentmada.com/api/change_password.php';

export default function ModifierMotDePasseScreen() {
  const { user } = useAuth();

  const [ancienMotDePasse, setAncienMotDePasse] = useState('');
  const [nouveauMotDePasse, setNouveauMotDePasse] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    try {
      if (!user?.id) {
        Alert.alert('Erreur', 'Utilisateur introuvable.');
        return;
      }

      if (!ancienMotDePasse || !nouveauMotDePasse || !confirmation) {
        Alert.alert('Validation', 'Veuillez remplir tous les champs.');
        return;
      }

      if (nouveauMotDePasse !== confirmation) {
        Alert.alert('Validation', 'La confirmation ne correspond pas.');
        return;
      }

      setLoading(true);

      const formData = new FormData();
      formData.append('user_id', String(user.id));
      formData.append('old_password', ancienMotDePasse);
      formData.append('new_password', nouveauMotDePasse);

      const response = await fetch(API_CHANGE_PASSWORD, {
        method: 'POST',
        body: formData,
        headers: {
          Accept: 'application/json',
        },
      });

      const data = await response.json();

      if (!response.ok || data?.success === false) {
        throw new Error(data?.message || 'Impossible de modifier le mot de passe.');
      }

      Alert.alert('Succès', 'Votre mot de passe a été mis à jour.');
      setAncienMotDePasse('');
      setNouveauMotDePasse('');
      setConfirmation('');
    } catch (error: any) {
      Alert.alert('Erreur', error?.message || 'Une erreur est survenue.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <KeyboardAwareScrollView
        style={styles.flex}
        contentContainerStyle={styles.scrollContent}
        enableOnAndroid
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.container}>
          <View style={styles.hero}>
            <View style={styles.heroIcon}>
              <Ionicons name="lock-closed-outline" size={22} color="#0F172A" />
            </View>
            <Text style={styles.title}>Modifier le mot de passe</Text>
            <Text style={styles.subtitle}>
              Choisissez un nouveau mot de passe sécurisé.
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.label}>Ancien mot de passe</Text>
            <TextInput
              style={styles.input}
              secureTextEntry
              value={ancienMotDePasse}
              onChangeText={setAncienMotDePasse}
              placeholder="Ancien mot de passe"
            />

            <Text style={styles.label}>Nouveau mot de passe</Text>
            <TextInput
              style={styles.input}
              secureTextEntry
              value={nouveauMotDePasse}
              onChangeText={setNouveauMotDePasse}
              placeholder="Nouveau mot de passe"
            />

            <Text style={styles.label}>Confirmation</Text>
            <TextInput
              style={styles.input}
              secureTextEntry
              value={confirmation}
              onChangeText={setConfirmation}
              placeholder="Confirmer le mot de passe"
            />

            <TouchableOpacity
              style={[styles.button, loading && { opacity: 0.7 }]}
              onPress={handleSave}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <>
                  <Ionicons name="save-outline" size={18} color="#FFF" />
                  <Text style={styles.buttonText}>Mettre à jour</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safeArea: { flex: 1, backgroundColor: '#F8FAFC' },
  scrollContent: { paddingBottom: Platform.OS === 'ios' ? 120 : 110 },
  container: { paddingHorizontal: 20, paddingTop: 12 },
  hero: { marginBottom: 18 },
  heroIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 21,
    color: '#64748B',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 8,
    marginTop: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 15,
    color: '#0F172A',
    backgroundColor: '#FFF',
  },
  button: {
    marginTop: 20,
    height: 54,
    borderRadius: 16,
    backgroundColor: '#111827',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  buttonText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '700',
  },
});