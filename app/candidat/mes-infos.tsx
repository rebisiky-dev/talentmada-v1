import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../src/context/AuthContext';

const API_GET_INFOS = 'https://talentmada.com/api/get_infos.php';
const API_UPDATE_INFOS = 'https://talentmada.com/api/update_infos.php';

export default function MesInfosScreen() {
  const { user } = useAuth();
  const userId = user?.id;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [nom, setNom] = useState('');
  const [email, setEmail] = useState('');
  const [telephone, setTelephone] = useState('');
  const [adresse, setAdresse]=useState('');
  const fetchInfos = async () => {
    try {
      if (!userId) {
        Alert.alert('Erreur', 'Utilisateur introuvable.');
        return;
      }

      setLoading(true);

      const response = await fetch(`${API_GET_INFOS}?user_id=${userId}`);
      const text = await response.text();

      let data: any = null;
      try {
        data = JSON.parse(text);
      } catch {
        console.log('Réponse brute get_mes_infos:', text);
      }

      if (!response.ok || !data?.success) {
        throw new Error(data?.message || 'Impossible de charger vos informations.');
      }

      const candidat = data?.candidat || {};

      setNom(candidat.nom ?? '');
      setEmail(candidat.email ?? '');
      setTelephone(candidat.telephone ?? '');
      setAdresse(candidat.adresse ?? '')
    } catch (error: any) {
      console.error('Erreur chargement infos:', error);
      Alert.alert('Erreur', error?.message || 'Impossible de charger vos informations.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInfos();
  }, [userId]);

  const handleSave = async () => {
    try {
      if (!userId) {
        Alert.alert('Erreur', 'Utilisateur introuvable.');
        return;
      }

      if (!nom.trim() || !email.trim() || !telephone.trim() || !adresse.trim()) {
        Alert.alert('Validation', 'Veuillez remplir tous les champs.');
        return;
      }

      setSaving(true);

      const formData = new FormData();
      formData.append('user_id', String(userId));
      formData.append('nom', nom.trim());
      formData.append('email', email.trim());
      formData.append('telephone', telephone.trim());
      formData.append('adresse', adresse.trim());

      const response = await fetch(API_UPDATE_INFOS, {
        method: 'POST',
        body: formData,
        headers: {
          Accept: 'application/json',
        },
      });

      const text = await response.text();

      let data: any = null;
      try {
        data = JSON.parse(text);
      } catch {
        console.log('Réponse brute update_mes_infos:', text);
      }

      if (!response.ok || !data?.success) {
        throw new Error(data?.message || 'Impossible de mettre à jour les informations.');
      }

      Alert.alert('Succès', 'Vos informations ont été mises à jour.');
      fetchInfos();
    } catch (error: any) {
      console.error('Erreur update infos:', error);
      Alert.alert('Erreur', error?.message || 'Impossible de sauvegarder les modifications.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color="#111827" />
          <Text style={styles.loadingText}>Chargement de votre profil...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <KeyboardAwareScrollView
        style={styles.flex}
        contentContainerStyle={styles.scrollContent}
        enableOnAndroid
        extraScrollHeight={24}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <View style={styles.hero}>
            <View style={styles.heroIcon}>
              <Ionicons name="person-outline" size={22} color="#0F172A" />
            </View>

            <Text style={styles.title}>Mes informations</Text>
            <Text style={styles.subtitle}>
              Gardez votre profil à jour pour faciliter vos candidatures.
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Informations personnelles</Text>
            <Text style={styles.cardSubtitle}>
              Ces informations sont utilisées dans votre dossier candidat.
            </Text>

            <View style={styles.fieldBlock}>
              <Text style={styles.label}>Nom et prénoms</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="person-outline" size={18} color="#64748B" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={nom}
                  onChangeText={setNom}
                  placeholder="Entrez votre nom complet"
                  placeholderTextColor="#94A3B8"
                />
              </View>
            </View>

            <View style={styles.fieldBlock}>
              <Text style={styles.label}>Adresse email</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="mail-outline" size={18} color="#64748B" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={email}
                  onChangeText={setEmail}
                  placeholder="Entrez votre adresse email"
                  placeholderTextColor="#94A3B8"
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>
            </View>

            <View style={styles.fieldBlock}>
              <Text style={styles.label}>Téléphone</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="call-outline" size={18} color="#64748B" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={telephone}
                  onChangeText={setTelephone}
                  placeholder="Entrez votre numéro"
                  placeholderTextColor="#94A3B8"
                  keyboardType="phone-pad"
                />
              </View>
            </View>
            
            <View style={styles.fieldBlock}>
              <Text style={styles.label}>Votre adresse : </Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="location-outline" size={18} color="#64748B" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={adresse}
                  onChangeText={setAdresse}
                  placeholder="Entrez votre Adresse exacte"
                  placeholderTextColor="#94A3B8"
                  keyboardType="default"
                  autoComplete="street-address"
                  textContentType="fullStreetAddress"
                />
              </View>

            </View>
            <TouchableOpacity
              style={[styles.primaryButton, saving && styles.primaryButtonDisabled]}
              onPress={handleSave}
              disabled={saving}
              activeOpacity={0.9}
            >
              {saving ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <Ionicons name="save-outline" size={18} color="#FFFFFF" />
                  <Text style={styles.primaryButtonText}>Enregistrer les modifications</Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.tipCard}>
            <Ionicons name="shield-checkmark-outline" size={18} color="#0F172A" />
            <Text style={styles.tipText}>
              Vérifiez bien votre email et votre téléphone pour être contacté plus facilement.
            </Text>
          </View>
        </View>
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  container: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  scrollContent: {
    paddingBottom: Platform.OS === 'ios' ? 120 : 110,
  },
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FAFC',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#64748B',
    fontWeight: '500',
  },
  hero: {
    marginBottom: 18,
  },
  heroIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.4,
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
    shadowColor: '#0F172A',
    shadowOpacity: 0.04,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 13,
    lineHeight: 20,
    color: '#64748B',
    marginBottom: 18,
  },
  fieldBlock: {
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 8,
  },
  inputWrapper: {
    minHeight: 54,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    color: '#0F172A',
    fontSize: 15,
    paddingVertical: 14,
  },
  primaryButton: {
    marginTop: 8,
    height: 54,
    borderRadius: 16,
    backgroundColor: '#111827',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  primaryButtonDisabled: {
    opacity: 0.7,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  tipCard: {
    marginTop: 16,
    marginBottom: 8,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  tipText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 20,
    color: '#475569',
    fontWeight: '500',
  },
});