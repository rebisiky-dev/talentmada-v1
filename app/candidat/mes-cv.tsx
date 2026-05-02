import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Linking,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../src/context/AuthContext';

const API_UPLOAD = 'https://talentmada.com/api/upload_cv.php';
const API_LIST = 'https://talentmada.com/api/get_dossiers.php';
const BASE_URL = 'https://talentmada.com/api/uploads/';

const DEFAULT_LM = `Bonjour,
Je vous propose ma candidature pour le poste de Alternance - Cabinet d'Expertise Comptable International H/F qui a retenu toute mon attention. Vous trouverez mes coordonnées et mon CV en pièce jointe.
Je me tiens à votre disposition pour toutes informations complémentaires.
Bien cordialement.`;

type CvItem = {
  id?: string | number;
  nom_fichier?: string;
  file_name?: string;
  fichier?: string;
  url?: string;
  lm?: string;
};

const sanitizeFilePart = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .toLowerCase();

const getExtension = (fileName: string, mimeType?: string) => {
  const fromName = fileName.split('.').pop();
  if (fromName && fromName !== fileName) return fromName.toLowerCase();

  if (mimeType === 'application/pdf') return 'pdf';
  if (mimeType?.includes('word')) return 'docx';
  return 'pdf';
};

export default function MesCvScreen() {
  const { user } = useAuth();
  const [cvs, setCvs] = useState<CvItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [lm, setLm] = useState(DEFAULT_LM);

  const nom = user?.nom ?? 'Nom';
  const prenom = user?.telephone ?? 'telephone';
  const userId = user?.id;

  const fetchCvs = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_LIST}?user_id=${userId ?? ''}`);
      const data = await response.json();

      let documents: CvItem[] = [];

      if (Array.isArray(data)) {
        documents = data;
      } else if (Array.isArray(data?.documents)) {
        documents = data.documents;
      }

      setCvs(documents);

      if (documents.length > 0 && documents[0]?.lm) {
        setLm(documents[0].lm || DEFAULT_LM);
      } else if (data?.lm) {
        setLm(data.lm || DEFAULT_LM);
      } else {
        setLm(DEFAULT_LM);
      }
    } catch (error) {
      console.error('Erreur chargement CV:', error);
      Alert.alert('Erreur', 'Impossible de charger la liste des CV.');
      setCvs([]);
      setLm(DEFAULT_LM);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCvs();
  }, []);


  const handlePickAndUpload = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: [
          'application/pdf',
          'application/msword',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        ],
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (result.canceled) return;

      const file = result.assets?.[0];
      if (!file) return;

      const extension = getExtension(file.name, file.mimeType);
      const newFileName = `${sanitizeFilePart(nom)}_${sanitizeFilePart(prenom)}_cv.${extension}`;

      const formData = new FormData();
      formData.append('user_id', String(userId ?? ''));
      formData.append('nom', nom);
      formData.append('lm', lm);
      formData.append('cv', {
        uri: file.uri,
        name: newFileName,
        type: file.mimeType || 'application/pdf',
      } as any);

      setUploading(true);

      const response = await fetch(API_UPLOAD, {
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
        console.log('Réponse brute upload:', text);
      }

      if (!response.ok || data?.success === false) {
        throw new Error(data?.message || "Erreur lors de l'envoi du CV.");
      }

      Alert.alert('Succès', `CV envoyé avec le nom : ${newFileName}`);
      fetchCvs();
    } catch (error: any) {
      console.error('Erreur upload CV:', error);
      Alert.alert('Erreur', error?.message || "Impossible d'envoyer le CV.");
    } finally {
      setUploading(false);
    }
  };

  const openCv = async (item: CvItem) => {
    const fileName = item.nom_fichier || item.file_name || item.fichier;
    const fileUrl = item.url || (fileName ? `${BASE_URL}${fileName}` : undefined);

    if (!fileUrl) {
      Alert.alert('Erreur', 'Lien du CV introuvable.');
      return;
    }

    const canOpen = await Linking.canOpenURL(fileUrl);
    if (!canOpen) {
      Alert.alert('Erreur', "Impossible d'ouvrir ce CV.");
      return;
    }

    Linking.openURL(fileUrl);
  };

  const renderItem = ({ item }: { item: CvItem }) => {
    const fileName = item.nom_fichier || item.file_name || item.fichier || 'CV';

    return (
      <View style={styles.cvRow}>
        <View style={styles.cvLeft}>
          <View style={styles.cvIcon}>
            <Ionicons name="document-text-outline" size={18} color="#0F172A" />
          </View>
          <Text style={styles.fileName} numberOfLines={1}>
            {fileName}
          </Text>
        </View>

        <TouchableOpacity style={styles.viewBtn} onPress={() => openCv(item)} activeOpacity={0.9}>
          <Text style={styles.viewText}>Voir</Text>
        </TouchableOpacity>
      </View>
    );
  };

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
              <Ionicons name="briefcase-outline" size={22} color="#0F172A" />
            </View>
            <Text style={styles.title}>Mes CV</Text>
            <Text style={styles.subtitle}>
              Gérez votre CV.
            </Text>
          </View>

          <View style={styles.uploadCard}>
            <View style={styles.uploadHeader}>
              <Text style={styles.cardTitle}>Mon CV</Text>
              <Text style={styles.cardSubtitle}>
                Importez un fichier PDF.
              </Text>
            </View>

            <TouchableOpacity
              style={[styles.primaryButton, uploading && styles.primaryButtonDisabled]}
              onPress={handlePickAndUpload}
              disabled={uploading}
              activeOpacity={0.9}
            >
              {uploading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <Ionicons name="cloud-upload-outline" size={18} color="#FFFFFF" />
                  <Text style={styles.primaryButtonText}>Choisir et envoyer un CV</Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.listCard}>
            <Text style={styles.cardTitle}>CV enregistrés</Text>
            <Text style={styles.cardSubtitle}>
              Retrouvez ici les documents déjà envoyés.
            </Text>

            {loading ? (
              <ActivityIndicator size="large" color="#111827" style={styles.loader} />
            ) : cvs.length === 0 ? (
              <Text style={styles.empty}>Aucun CV disponible.</Text>
            ) : (
              <FlatList
                data={cvs}
                keyExtractor={(item, index) => String(item.id ?? index)}
                renderItem={renderItem}
                ItemSeparatorComponent={() => <View style={styles.separator} />}
                scrollEnabled={false}
              />
            )}
          </View>

          
          <View style={styles.tipCard}>
            <Ionicons name="information-circle-outline" size={18} color="#0F172A" />
            <Text style={styles.tipText}>
              Pense à garder un CV à jour pour améliorer la qualité de tes candidatures.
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
  scrollContent: {
    paddingBottom: Platform.OS === 'ios' ? 120 : 110,
  },
  container: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  hero: {
    marginBottom: 18,
  },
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
    letterSpacing: -0.4,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 21,
    color: '#64748B',
  },
  uploadCard: {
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
    marginBottom: 16,
  },
  uploadHeader: {
    marginBottom: 16,
  },
  listCard: {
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
    marginBottom: 16,
  },
  messageCard: {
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
    marginBottom: 16,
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
  },
  primaryButton: {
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
  secondaryButton: {
    marginTop: 8,
    height: 52,
    borderRadius: 16,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  secondaryButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  cvRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 10,
  },
  cvLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  cvIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  fileName: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
  },
  viewBtn: {
    backgroundColor: '#EEF2FF',
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  viewText: {
    color: '#111827',
    fontWeight: '700',
    fontSize: 13,
  },
  separator: {
    height: 8,
  },
  empty: {
    textAlign: 'center',
    color: '#64748B',
    marginTop: 18,
    fontSize: 14,
  },
  loader: {
    marginTop: 20,
  },
  textArea: {
    minHeight: 190,
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 15,
    lineHeight: 22,
    color: '#0F172A',
    backgroundColor: '#FFFFFF',
    marginBottom: 12,
  },
  tipCard: {
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 8,
  },
  tipText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 20,
    color: '#475569',
    fontWeight: '500',
  },
});