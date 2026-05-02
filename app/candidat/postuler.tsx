import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Linking,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppModal from '../../components/alert';
import ModalError from '../../components/ModalError';

import { useAuth } from '../../src/context/AuthContext';


const API_UPLOAD = 'https://talentmada.com/api/upload_cv.php';
const API_LIST = 'https://talentmada.com/api/get_cv.php';
const API_UPDATE_LM = 'https://talentmada.com/api/update_lm.php';
const API_APPLY = 'https://talentmada.com/api/postuler.php';
const BASE_URL = 'https://talentmada.com/api/uploads/';

type CvItem = {
  id?: string | number;
  nom_fichier?: string;
  file_name?: string;
  fichier?: string;
  cv?: string;
  url?: string;
  lm?: string;
};

type ApiResult = {
  success?: boolean;
  message?: string;
  id?: string | number;
  cv?: string | null;
  lm?: string | null;
  url?: string | null;
  [key: string]: any;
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

const getCvName = (item?: CvItem | null) =>
  item?.nom_fichier || item?.file_name || item?.fichier || item?.cv || '';

async function parseApiResponse(response: Response): Promise<ApiResult> {
  const text = await response.text();

  try {
    return JSON.parse(text);
  } catch {
    console.log('Réponse brute API:', text);
    throw new Error('Réponse invalide du serveur.');
  }
}


export default function PostulerScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const { jobId,jobTitre } = useLocalSearchParams();

  const [cvs, setCvs] = useState<CvItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [savingLm, setSavingLm] = useState(false);
  const [sending, setSending] = useState(false);
const [lm, setLm] = useState('');
  const [selectedCv, setSelectedCv] = useState<CvItem | null>(null);

  const [modalVisible, setModalVisible] = useState(false);
  const [modalType, setModalType] = useState<'success' | 'error'>('success');
  const [modalMessage, setModalMessage] = useState('');
const showModal = (type: 'success' | 'error', message: string) => {
  setModalType(type);
  setModalMessage(message);
  setModalVisible(true);
};
const [errorMessage, setErrorMessage] = useState('');
const [errorVisible, setErrorVisible] = useState(false);

const showError = (msg: string) => {
  setErrorMessage(msg);
  setErrorVisible(true);
};

  const nom = user?.nom ?? 'Nom';
  const prenom = user?.nom ?? 'prenom';
  const userId = user?.id;
  
  const jobTitleStr =
  typeof jobTitre === 'string'
    ? jobTitre
    : Array.isArray(jobTitre)
    ? jobTitre[0]
    : undefined;
    
  const generateDefaultLM = (poste = 'ce poste') => `Bonjour,

    Je souhaite vous proposer ma candidature pour le poste de ${poste} qui a retenu toute mon attention.

    Vous trouverez mon CV ci-joint.

    Je me tiens à votre disposition pour toute information complémentaire.

    Bien cordialement.`;

// ✅ FETCH CV + MESSAGE = SOURCE UNIQUE
const fetchCvs = useCallback(async () => {
  if (!userId) {
    setCvs([]);
    setSelectedCv(null);
    setLm(generateDefaultLM(jobTitleStr || 'ce poste'));
    setLoading(false);
    return;
  }

  try {
    setLoading(true);

    const response = await fetch(`${API_LIST}?user_id=${userId}`);
    const data = await parseApiResponse(response);

    if (!response.ok || data?.success === false) {
      showError(data?.message || 'Impossible de charger le dossier.');
    }

    let documents: CvItem[] = [];

    if (data?.cv) {
      documents = [
        {
          id: data.id || 'current',
          cv: data.cv,
          nom_fichier: data.cv,
          file_name: data.cv,
          fichier: data.cv,
          url: data.url || `${BASE_URL}${data.cv}`,
          lm: data.lm,
        },
      ];
    }

    setCvs(documents);
    setSelectedCv(documents.length > 0 ? documents[0] : null);

    // ✅ LOGIQUE PROPRE : priorité API sinon default
    const finalLm =
      data?.lm && data.lm.trim() !== ''
        ? data.lm
        : generateDefaultLM(jobTitleStr || 'ce poste');

    setLm(finalLm);

  } catch (error) {
    console.error('Erreur chargement CV:', error);
    showModal('error', 'Impossible de charger le CV.');
    setCvs([]);
    setSelectedCv(null);
    setLm(generateDefaultLM(jobTitleStr || 'ce poste'));
  } finally {
    setLoading(false);
  }
}, [userId, jobTitleStr]);

useEffect(() => {
  fetchCvs();
}, [fetchCvs]);
    
  const handleSaveLm = async () => {
    try {
      if (!userId) {
        showModal('error', 'Utilisateur introuvable.');
        return;
      }

      const trimmedLm = lm.trim();

      if (!trimmedLm) {
        showModal('error', "Le message d'accompagnement est vide.");
        return;
      }

      setSavingLm(true);

      const formData = new FormData();
      formData.append('user_id', String(userId));
      formData.append('lm', trimmedLm);

      const response = await fetch(API_UPDATE_LM, {
        method: 'POST',
        body: formData,
        headers: { Accept: 'application/json' },
      });

      const data = await parseApiResponse(response);

      if (!response.ok || data?.success === false) {
        showError(data?.message || 'Erreur lors de la sauvegarde du texte.');
      }

      setLm(trimmedLm);
      showModal('success', "Le message d'accompagnement a bien été enregistré.");
    } catch (error: any) {
      console.error("Erreur update message d'accompagnement:", error);
      showModal('error', error?.message || 'Impossible de sauvegarder le texte.');
    } finally {
      setSavingLm(false);
    }
  };

  const handlePickAndUpload = async () => {
    try {
      if (!userId) {
       showModal('error', 'Utilisateur introuvable.');
        return;
      }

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
      formData.append('user_id', String(userId));
      formData.append('nom', nom);
      formData.append('lm', lm.trim() || '');
      formData.append('cv', {
        uri: file.uri,
        name: newFileName,
        type: file.mimeType || 'application/pdf',
      } as any);

      setUploading(true);

      const response = await fetch(API_UPLOAD, {
        method: 'POST',
        body: formData,
        headers: { Accept: 'application/json' },
      });

      const data = await parseApiResponse(response);

      if (!response.ok || data?.success === false) {
        showError(data?.message || "Erreur lors de l'envoi du CV.");
      }

      showModal('success', `CV envoyé avec le nom : ${newFileName}`);
      await fetchCvs();
    } catch (error: any) {
      console.error('Erreur upload CV:', error);
      showModal('error', error?.message || "Impossible d'envoyer le CV.");
    } finally {
      setUploading(false);
    }
  };

  const openCv = async (item: CvItem) => {
    try {
      const fileName = getCvName(item);
      const fileUrl = item.url || (fileName ? `${BASE_URL}${fileName}` : undefined);

      if (!fileUrl) {
        showModal('error', 'Lien du CV introuvable.');
        return;
      }

      const canOpen = await Linking.canOpenURL(fileUrl);
      if (!canOpen) {
        showModal('error', "Impossible d'ouvrir ce CV.");
        return;
      }

      await Linking.openURL(fileUrl);
    } catch (error) {
      console.error('Erreur ouverture CV:', error);
      showModal('error', "Impossible d'ouvrir ce CV.");
    }
  };

  const handleSendApplication = async () => {
    try {
      if (!userId) {
        showModal('error', 'Utilisateur introuvable.');
        return;
      }

      if (!jobId) {
        showModal('error', 'Offre introuvable.');
        return;
      }

      const trimmedLm = lm.trim();

      if (!trimmedLm) {
        showModal('error', "Le message d'accompagnement est vide.");
        return;
      }

      const selectedCvName = getCvName(selectedCv);

      if (!selectedCvName) {
        showModal('error', 'Veuillez importer un CV avant de postuler.');
        return;
      }

      setSending(true);

      const formData = new FormData();
      formData.append('user_id', String(userId));
      formData.append('job_id', String(jobId));
      formData.append('lm', trimmedLm);
      formData.append('cv_filename', selectedCvName);

      const response = await fetch(API_APPLY, {
        method: 'POST',
        body: formData,
        headers: { Accept: 'application/json' },
      });

      const data = await parseApiResponse(response);

      if (!response.ok || data?.success === false) {
        showError(data?.message || 'Erreur lors de la candidature.');
      }

      showModal('success', data?.message || 'Votre candidature a bien été envoyée.');
      router.back();
    } catch (error: any) {
      console.error('Erreur candidature:', error);
      showModal('error', error?.message || "Impossible d'envoyer la candidature.");
    } finally {
      setSending(false);
    }
  };

  const renderItem = ({ item }: { item: CvItem }) => {
    const fileName = getCvName(item) || 'CV';
    const isSelected = getCvName(selectedCv) === getCvName(item);

    return (
      <TouchableOpacity
        style={[styles.cvRow, isSelected && styles.cvRowSelected]}
        onPress={() => setSelectedCv(item)}
        activeOpacity={0.9}
      >
        <View style={styles.cvLeft}>
          <View style={styles.cvIcon}>
            <Ionicons name="document-text-outline" size={18} color="#0F172A" />
          </View>
          <Text style={styles.fileName} numberOfLines={1}>
            {fileName}
          </Text>
        </View>

        <View style={styles.cvActions}>
          <TouchableOpacity
            style={styles.viewBtn}
            onPress={() => openCv(item)}
            activeOpacity={0.9}
          >
            <Text style={styles.viewText}>Voir</Text>
          </TouchableOpacity>

          {isSelected && (
            <Ionicons name="checkmark-circle" size={22} color="#16A34A" />
          )}
        </View>
      </TouchableOpacity>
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
              <Ionicons name="paper-plane-outline" size={22} color="#0F172A" />
            </View>
            <Text style={styles.title}>Postuler</Text>
            <Text style={styles.subtitle}>
              Vérifiez votre CV, modifiez votre message d&apos;accompagnement puis envoyez votre candidature.
            </Text>
          </View>

          <View style={styles.messageCard}>
            <Text style={styles.cardTitle}>Message d&apos;accompagnement</Text>
            <Text style={styles.cardSubtitle}>
              Ce texte sera envoyé avec votre candidature.
            </Text>

            <TextInput
              style={styles.textArea}
              value={lm}
              onChangeText={setLm}
              multiline
              textAlignVertical="top"
              placeholder="Saisissez votre message d'accompagnement"
              placeholderTextColor="#94A3B8"
            />

            <TouchableOpacity
              style={[styles.secondaryButton, savingLm && styles.primaryButtonDisabled]}
              onPress={handleSaveLm}
              disabled={savingLm}
              activeOpacity={0.9}
            >
              {savingLm ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <Ionicons name="save-outline" size={18} color="#FFFFFF" />
                  <Text style={styles.secondaryButtonText}>Update</Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.uploadCard}>
            <View style={styles.uploadHeader}>
              <Text style={styles.cardTitle}>Ajouter ou remplacer votre CV</Text>
              <Text style={styles.cardSubtitle}>
                Importez un fichier PDF, DOC ou DOCX.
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
            <Text style={styles.cardTitle}>Mon CV actuel</Text>
            <Text style={styles.cardSubtitle}>
              Vérifiez le CV qui sera envoyé pour cette offre.
            </Text>

            {loading ? (
              <ActivityIndicator size="large" color="#111827" style={styles.loader} />
            ) : cvs.length === 0 ? (
              <Text style={styles.empty}>Aucun CV disponible.</Text>
            ) : (
              <FlatList
                data={cvs}
                keyExtractor={(item, index) => String(item.id ?? getCvName(item) ?? index)}
                renderItem={renderItem}
                ItemSeparatorComponent={() => <View style={styles.separator} />}
                scrollEnabled={false}
              />
            )}
          </View>

          <TouchableOpacity
            style={[styles.applyButton, sending && styles.primaryButtonDisabled]}
            onPress={handleSendApplication}
            disabled={sending}
            activeOpacity={0.9}
          >
            {sending ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <Ionicons name="paper-plane-outline" size={18} color="#FFFFFF" />
                <Text style={styles.applyButtonText}>Envoyer la candidature</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
        <AppModal
        visible={modalVisible}
        type={modalType}
        message={modalMessage}
        onClose={() => setModalVisible(false)}
        />
        <ModalError
  visible={errorVisible}
  message={errorMessage}
  onClose={() => setErrorVisible(false)}
/>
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
  applyButton: {
    height: 56,
    borderRadius: 16,
    backgroundColor: '#16A34A',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    marginBottom: 18,
  },
  applyButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  cvRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 14,
  },
  cvRowSelected: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  cvLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  cvActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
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
});