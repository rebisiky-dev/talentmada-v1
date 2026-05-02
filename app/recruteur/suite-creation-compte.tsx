import axios from 'axios';
import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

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

  const numericUserId = useMemo(() => Number(user_id), [user_id]);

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

      const response = await axios.post(
        'https://talentmada.com/api/recruteur-completer-profil.php',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      if (response.data?.success) {
        showMessage('Profil recruteur complété avec succès.', 'success');

        setTimeout(() => {
          router.replace('/recruteur/profile');
        }, 1200);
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

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.hero}>
          <Text style={styles.badge}>Profil entreprise</Text>
          <Text style={styles.title}>Compléter votre profil</Text>
          <Text style={styles.subtitle}>
            Ajoutez les informations de votre entreprise pour inspirer confiance
            aux candidats.
          </Text>
        </View>

        <View style={styles.card}>
          {!!message && (
            <View
              style={[
                styles.messageBox,
                messageType === 'success' ? styles.successBox : styles.errorBox,
              ]}
            >
              <Text
                style={[
                  styles.messageText,
                  messageType === 'success'
                    ? styles.successText
                    : styles.errorText,
                ]}
              >
                {message}
              </Text>
            </View>
          )}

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

  card: {
    backgroundColor: COLORS.white,
    borderRadius: 26,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 12,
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