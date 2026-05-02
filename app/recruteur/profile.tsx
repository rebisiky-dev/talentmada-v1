import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

type RecruiterProfile = {
  user_id: number;
  logo?: string | null;
  secteur?: string;
  description_entreprise?: string;
  pays?: string;
  site_web?: string;
  date_creation?: string;
};

const API_SAVE = 'https://talentmada.com/api/recruteur-completer-profil.php';
const API_GET = 'https://talentmada.com/api/recruteur-get-profil.php';
const BASE_URL = 'https://talentmada.com/';

export default function SuiteCreationCompteScreen() {
  const { user_id } = useLocalSearchParams<{ user_id?: string }>();

  const [logo, setLogo] = useState<string | null>(null);
  const [secteur, setSecteur] = useState('');
  const [descriptionEntreprise, setDescriptionEntreprise] = useState('');
  const [pays, setPays] = useState('');
  const [siteWeb, setSiteWeb] = useState('');

  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error' | ''>('');
  const [loading, setLoading] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);

  const [existingProfile, setExistingProfile] = useState<RecruiterProfile | null>(null);

  const numericUserId = useMemo(() => Number(user_id), [user_id]);

  useEffect(() => {
    checkExistingProfile();
  }, [numericUserId]);

  const checkExistingProfile = async () => {
    try {
      if (!numericUserId || Number.isNaN(numericUserId)) {
        setLoadingProfile(false);
        return;
      }

      setLoadingProfile(true);

      const response = await axios.get(`${API_GET}?user_id=${numericUserId}`);
      const data = response.data;

      if (data?.success && data?.exists && data?.profil) {
        setExistingProfile(data.profil);
      } else {
        setExistingProfile(null);
      }
    } catch (error: any) {
      console.log('Erreur chargement profil recruteur:', error?.response?.data || error?.message || error);
      setExistingProfile(null);
    } finally {
      setLoadingProfile(false);
    }
  };

  const showMessage = (text: string, type: 'success' | 'error') => {
    setMessage(text);
    setMessageType(type);
  };

  const pickLogo = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          'Permission requise',
          'Veuillez autoriser l’accès à la galerie pour choisir un logo.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.9,
      });

      if (!result.canceled && result.assets?.length > 0) {
        setLogo(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Erreur sélection image:', error);
      showMessage("Impossible de sélectionner l'image.", 'error');
    }
  };

  const isValidUrl = (value: string) => {
    const trimmed = value.trim();
    return /^(https?:\/\/)([\w-]+\.)+[\w-]{2,}(\/\S*)?$/.test(trimmed);
  };

  const handleSave = async () => {
    setMessage('');
    setMessageType('');

    if (!numericUserId || Number.isNaN(numericUserId)) {
      showMessage("Utilisateur introuvable. Recommencez l'inscription.", 'error');
      return;
    }

    if (!logo || !secteur.trim() || !descriptionEntreprise.trim() || !pays.trim() || !siteWeb.trim()) {
      showMessage('Veuillez remplir tous les champs et ajouter un logo.', 'error');
      return;
    }

    if (!isValidUrl(siteWeb)) {
      showMessage('Veuillez entrer une URL valide commençant par http:// ou https://', 'error');
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();

      const filename = logo.split('/').pop() || `logo-${Date.now()}.jpg`;
      const extension = filename.split('.').pop()?.toLowerCase();

      let mimeType = 'image/jpeg';
      if (extension === 'png') mimeType = 'image/png';
      if (extension === 'webp') mimeType = 'image/webp';

      formData.append('user_id', String(numericUserId));
      formData.append('secteur', secteur.trim());
      formData.append('description_entreprise', descriptionEntreprise.trim());
      formData.append('pays', pays.trim());
      formData.append('site_web', siteWeb.trim());
      formData.append(
        'date_creation',
        new Date().toISOString().slice(0, 19).replace('T', ' ')
      );

      formData.append('logo', {
        uri: logo,
        name: filename,
        type: mimeType,
      } as any);

      const response = await axios.post(API_SAVE, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data?.success) {
        showMessage('Profil recruteur complété avec succès.', 'success');
        await checkExistingProfile();
      } else {
        showMessage(response.data?.message || 'Une erreur est survenue.', 'error');
      }
    } catch (error: any) {
      console.log('ERROR:', error?.response?.data || error?.message || error);
      showMessage('Impossible de contacter le serveur.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const getLogoUri = (value?: string | null) => {
    if (!value) return null;
    if (value.startsWith('http://') || value.startsWith('https://')) return value;
    return `${BASE_URL}${value}`;
  };

  const openWebsite = async (url?: string) => {
    if (!url) return;
    const supported = await Linking.canOpenURL(url);
    if (!supported) {
      Alert.alert('Lien invalide', 'Impossible d’ouvrir ce site web.');
      return;
    }
    Linking.openURL(url);
  };

  const goToCandidatures = () => {
    router.push('/recruteur/candidatures');
  };

  const goToOffers = () => {
    router.push('/recruteur/mes-offres');
  };

  if (loadingProfile) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color="#111111" />
          <Text style={styles.stateText}>Chargement du profil...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const profileExists = !!existingProfile;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.hero}>
          <Text style={styles.badge}>Profil entreprise</Text>
          <Text style={styles.title}>
            {profileExists ? 'Votre profil entreprise' : 'Compléter votre profil'}
          </Text>
          <Text style={styles.subtitle}>
            {profileExists
              ? 'Vos informations sont déjà enregistrées. Gérez vos actions depuis cet espace.'
              : 'Ajoutez les informations de votre entreprise pour inspirer confiance aux candidats.'}
          </Text>
        </View>

        {!!message && !profileExists && (
          <View
            style={[
              styles.messageBox,
              messageType === 'success' ? styles.successBox : styles.errorBox,
            ]}
          >
            <Text
              style={[
                styles.messageText,
                messageType === 'success' ? styles.successText : styles.errorText,
              ]}
            >
              {message}
            </Text>
          </View>
        )}

        {profileExists ? (
          <>
            <View style={styles.profileCard}>
              <View style={styles.profileHeader}>
                <View style={styles.logoCardWrap}>
                  {getLogoUri(existingProfile?.logo) ? (
                    <Image
                      source={{ uri: getLogoUri(existingProfile?.logo)! }}
                      style={styles.companyLogo}
                    />
                  ) : (
                    <View style={styles.logoFallback}>
                      <Ionicons name="business-outline" size={28} color="#0F172A" />
                    </View>
                  )}
                </View>

                <View style={styles.profileHeaderText}>
                  <Text style={styles.profileTitle}>Entreprise enregistrée</Text>
                  <Text style={styles.profileSubtitle}>
                    Profil recruteur complété avec succès
                  </Text>
                </View>
              </View>

              <View style={styles.infoGrid}>
                <View style={styles.infoItem}>
                  <Text style={styles.infoLabel}>Secteur</Text>
                  <Text style={styles.infoValue}>
                    {existingProfile?.secteur || 'Non renseigné'}
                  </Text>
                </View>

                <View style={styles.infoItem}>
                  <Text style={styles.infoLabel}>Pays</Text>
                  <Text style={styles.infoValue}>
                    {existingProfile?.pays || 'Non renseigné'}
                  </Text>
                </View>

                <View style={styles.infoItemFull}>
                  <Text style={styles.infoLabel}>Site web</Text>
                  <Pressable onPress={() => openWebsite(existingProfile?.site_web)}>
                    <Text style={styles.linkValue}>
                      {existingProfile?.site_web || 'Non renseigné'}
                    </Text>
                  </Pressable>
                </View>

                <View style={styles.infoItemFull}>
                  <Text style={styles.infoLabel}>Description</Text>
                  <Text style={styles.infoDescription}>
                    {existingProfile?.description_entreprise || 'Non renseigné'}
                  </Text>
                </View>
              </View>

              <Pressable
                style={({ pressed }) => [
                  styles.secondaryButton,
                  pressed && styles.buttonPressed,
                ]}
                onPress={() => router.push('/recruteur/profile')}
              >
                <Ionicons name="create-outline" size={18} color="#0F172A" />
                <Text style={styles.secondaryButtonText}>Modifier mon profil</Text>
              </Pressable>
            </View>

            <View style={styles.quickActionsSection}>
              <Text style={styles.quickActionsTitle}>Accès rapides</Text>

              <Pressable
                style={({ pressed }) => [
                  styles.quickCard,
                  pressed && styles.quickCardPressed,
                ]}
                onPress={goToCandidatures}
              >
                <View style={styles.quickIcon}>
                  <Ionicons name="people-outline" size={22} color="#0F172A" />
                </View>

                <View style={styles.quickContent}>
                  <Text style={styles.quickTitle}>Candidatures</Text>
                  <Text style={styles.quickSubtitle}>
                    Consultez les profils reçus et gérez vos réponses.
                  </Text>
                </View>

                <Ionicons name="chevron-forward" size={20} color="#98A2B3" />
              </Pressable>

              <Pressable
                style={({ pressed }) => [
                  styles.quickCard,
                  pressed && styles.quickCardPressed,
                ]}
                onPress={goToOffers}
              >
                <View style={styles.quickIcon}>
                  <Ionicons name="briefcase-outline" size={22} color="#0F172A" />
                </View>

                <View style={styles.quickContent}>
                  <Text style={styles.quickTitle}>Mes offres</Text>
                  <Text style={styles.quickSubtitle}>
                    Gérez vos annonces et publiez de nouvelles opportunités.
                  </Text>
                </View>

                <Ionicons name="chevron-forward" size={20} color="#98A2B3" />
              </Pressable>
            </View>
          </>
        ) : (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Logo de l’entreprise</Text>

            <Pressable style={styles.logoPicker} onPress={pickLogo}>
              {logo ? (
                <Image source={{ uri: logo }} style={styles.logoPreview} />
              ) : (
                <View style={styles.logoPlaceholder}>
                  <Text style={styles.logoPlus}>+</Text>
                  <Text style={styles.logoText}>Ajouter un logo</Text>
                  <Text style={styles.logoHint}>PNG, JPG, WEBP</Text>
                </View>
              )}
            </Pressable>

            {logo && (
              <Pressable onPress={pickLogo} style={styles.changeLogoButton}>
                <Text style={styles.changeLogoText}>Changer le logo</Text>
              </Pressable>
            )}

            <View style={styles.field}>
              <Text style={styles.label}>Secteur</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: Informatique, Finance, RH..."
                placeholderTextColor="#98A2B3"
                value={secteur}
                onChangeText={setSecteur}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Description de l’entreprise</Text>
              <TextInput
                style={[styles.input, styles.textarea]}
                placeholder="Présentez brièvement votre entreprise..."
                placeholderTextColor="#98A2B3"
                value={descriptionEntreprise}
                onChangeText={setDescriptionEntreprise}
                multiline
                textAlignVertical="top"
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Pays</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: Madagascar"
                placeholderTextColor="#98A2B3"
                value={pays}
                onChangeText={setPays}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Site web</Text>
              <TextInput
                style={styles.input}
                placeholder="https://votre-entreprise.com"
                placeholderTextColor="#98A2B3"
                value={siteWeb}
                onChangeText={setSiteWeb}
                autoCapitalize="none"
                keyboardType="url"
              />
            </View>

            <Pressable
              onPress={handleSave}
              disabled={loading}
              style={({ pressed }) => [
                styles.button,
                pressed && styles.buttonPressed,
                loading && styles.buttonDisabled,
              ]}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.buttonText}>Enregistrer et continuer</Text>
              )}
            </Pressable>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const COLORS = {
  bg: '#F8FAFC',
  white: '#FFFFFF',
  text: '#0F172A',
  muted: '#667085',
  border: '#E4E7EC',
  soft: '#F2F4F7',
  primary: '#111111',
  successBg: '#ECFDF3',
  successText: '#027A48',
  errorBg: '#FEF3F2',
  errorText: '#B42318',
  link: '#175CD3',
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },

  container: {
    flexGrow: 1,
    paddingHorizontal: 10,
    paddingVertical: 10,
  },

  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },

  stateText: {
    marginTop: 12,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.muted,
  },

  hero: {
    marginBottom: 22,
    alignItems: 'center',
  },

  badge: {
    backgroundColor: '#EEF2F6',
    color: COLORS.text,
    fontSize: 12,
    fontWeight: '700',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    overflow: 'hidden',
    marginBottom: 14,
  },

  title: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'center',
    letterSpacing: -0.7,
    marginBottom: 8,
  },

  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: COLORS.muted,
    textAlign: 'center',
    paddingHorizontal: 6,
  },

  messageBox: {
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 16,
  },

  successBox: {
    backgroundColor: COLORS.successBg,
  },

  errorBox: {
    backgroundColor: COLORS.errorBg,
  },

  messageText: {
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '700',
  },

  successText: {
    color: COLORS.successText,
  },

  errorText: {
    color: COLORS.errorText,
  },

  card: {
    backgroundColor: COLORS.white,
    borderRadius: 26,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  profileCard: {
    backgroundColor: COLORS.white,
    borderRadius: 26,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 18,
  },

  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },

  logoCardWrap: {
    marginRight: 14,
  },

  companyLogo: {
    width: 78,
    height: 78,
    borderRadius: 20,
    backgroundColor: '#F8FAFC',
  },

  logoFallback: {
    width: 78,
    height: 78,
    borderRadius: 20,
    backgroundColor: '#EEF2F6',
    alignItems: 'center',
    justifyContent: 'center',
  },

  profileHeaderText: {
    flex: 1,
  },

  profileTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 4,
  },

  profileSubtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.muted,
  },

  infoGrid: {
    gap: 14,
    marginBottom: 18,
  },

  infoItem: {
    backgroundColor: '#FCFCFD',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
  },

  infoItemFull: {
    backgroundColor: '#FCFCFD',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
  },

  infoLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.muted,
    marginBottom: 6,
    textTransform: 'uppercase',
  },

  infoValue: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },

  linkValue: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.link,
    textDecorationLine: 'underline',
  },

  infoDescription: {
    fontSize: 14,
    lineHeight: 22,
    color: COLORS.text,
  },

  secondaryButton: {
    height: 52,
    borderRadius: 18,
    backgroundColor: '#F2F4F7',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },

  secondaryButtonText: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '800',
  },

  quickActionsSection: {
    gap: 12,
  },

  quickActionsTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 2,
  },

  quickCard: {
    backgroundColor: COLORS.white,
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
  },

  quickCardPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.995 }],
  },

  quickIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: '#EEF2F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  quickContent: {
    flex: 1,
  },

  quickTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 4,
  },

  quickSubtitle: {
    fontSize: 13,
    lineHeight: 20,
    color: COLORS.muted,
    paddingRight: 10,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 12,
  },

  logoPicker: {
    height: 180,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: '#FCFCFD',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    overflow: 'hidden',
  },

  logoPreview: {
    width: '100%',
    height: '100%',
  },

  logoPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  logoPlus: {
    fontSize: 34,
    color: COLORS.text,
    fontWeight: '300',
    marginBottom: 6,
  },

  logoText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 4,
  },

  logoHint: {
    fontSize: 13,
    color: COLORS.muted,
  },

  changeLogoButton: {
    alignSelf: 'center',
    marginBottom: 16,
  },

  changeLogoText: {
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '700',
  },

  field: {
    marginBottom: 14,
  },

  label: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 8,
    marginLeft: 2,
  },

  input: {
    minHeight: 56,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 18,
    backgroundColor: '#FCFCFD',
    paddingHorizontal: 16,
    fontSize: 15,
    color: COLORS.text,
  },

  textarea: {
    minHeight: 130,
    paddingTop: Platform.OS === 'ios' ? 16 : 14,
  },

  button: {
    height: 58,
    backgroundColor: COLORS.primary,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },

  buttonPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.99 }],
  },

  buttonDisabled: {
    opacity: 0.7,
  },

  buttonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.1,
  },
});