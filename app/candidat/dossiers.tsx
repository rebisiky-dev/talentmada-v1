import axios from 'axios';
import * as DocumentPicker from 'expo-document-picker';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Linking, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../../src/context/AuthContext';

const API_UPLOAD = 'https://talentmada.com/api/upload_dossiers.php';
const API_LIST = 'https://talentmada.com/api/get_dossiers.php';
const BASE_URL = 'https://talentmada.com/api/uploads/';

export default function DossiersScreen() {
  const { user } = useAuth();
const [file, setFile] = useState<any>(null);
const [dossiers, setDossiers] = useState<any[]>([]);

  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  // ======= FETCH DOSSIERS EXISTANTS =======
const fetchDossiers = async () => {
  if (!user?.id) return;

  setFetching(true);
  try {
    const { data } = await axios.get(`${API_LIST}?user_id=${user.id}`);
    if (data.success) {
      setDossiers(data.dossiers || []);
    }
  } catch (e) {
    console.log(e);
  } finally {
    setFetching(false);
  }
};
  useEffect(() => {
    fetchDossiers();
  }, []);

  // ======= PICK FILE =======
const pickFile = async () => {
  const result = await DocumentPicker.getDocumentAsync({
    type: 'application/pdf',
    copyToCacheDirectory: true,
  });
    setFile(result);
};
  // ======= UPLOAD FILES =======
const uploadFile = async () => {
  setMessage(null);

  if (!user?.id) {
    setMessage({ type: 'error', text: 'Utilisateur non connecté' });
    return;
  }

  if (!file) {
    setMessage({ type: 'error', text: 'Veuillez choisir un fichier' });
    return;
  }

  setLoading(true);

  const formData = new FormData();
  formData.append('user_id', String(user.id));

  formData.append('file', {
    uri: Platform.OS === 'ios' ? file.uri.replace('file://', '') : file.uri,
    name: file.name ?? 'document.pdf',
    type: 'application/pdf',
  } as any);

  try {
    const { data } = await axios.post(API_UPLOAD, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });

    if (data.success) {
      const newDossier = data.filename;

      setDossiers(prev => [newDossier, ...prev]);

      setMessage({ type: 'success', text: 'Dossier ajouté' });
      setFile(null);
    } else {
      setMessage({ type: 'error', text: data.message });
    }
  } catch (e) {
    console.log(e);
    setMessage({ type: 'error', text: 'Erreur upload' });
  } finally {
    setLoading(false);
  }
};
  // ======= OPEN PDF =======
  const openFile = (filename: string) => {
    Linking.openURL(BASE_URL + filename).catch(err => console.error('Erreur ouverture fichier:', err));
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 30 }}>
      <Text style={styles.title}>Mes Dossiers</Text>

      {message && (
        <Text style={[styles.message, message.type === 'success' ? styles.success : styles.error]}>
          {message.text}
        </Text>
      )}

      {/* FORMULAIRE UPLOAD => DISPARAÎT SI FICHIERS EXISTENT */}
        <>
          <TouchableOpacity style={styles.button} onPress={pickFile}>
          <Text style={styles.buttonText}>
          {file?.name || 'Choisir un fichier PDF'}
          </Text>
          </TouchableOpacity>

          <TouchableOpacity
          style={styles.uploadBtn}
          onPress={uploadFile}
          disabled={loading}
          >
          {loading ? <ActivityIndicator color="#FFF" /> : (
          <Text style={styles.uploadText}>Ajouter dossier</Text>
          )}
          </TouchableOpacity>
        </>

      {/* LISTE DES DOSSIERS */}
          <View style={{ marginTop: 20 }}>
          <Text style={styles.sectionTitle}>Mes dossiers</Text>

          {fetching ? (
          <ActivityIndicator />
          ) : dossiers.length === 0 ? (
          <Text style={styles.empty}>Aucun dossier</Text>
          ) : (
          dossiers.map((file, index) => (
          <View key={index} style={styles.docRow}>
          <Text style={styles.fileName}>📄 {file}</Text>

          <TouchableOpacity
            style={styles.viewBtn}
            onPress={() => openFile(file)}
          >
            <Text style={styles.viewText}>Voir</Text>
          </TouchableOpacity>
          </View>
          ))
          )}
          </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  docRow: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
  backgroundColor: '#FFF',
  paddingVertical: 12,
  paddingHorizontal: 15,
  borderRadius: 30,
  borderWidth: 1,
  borderColor: '#5A2D0C',
  marginBottom: 12,
  elevation: 2,
},

fileName: {
  flex: 1,
  color: '#000',
  fontWeight: 'bold',
  fontSize: 14,
},

viewBtn: {
  backgroundColor: '#000',
  paddingVertical: 8,
  paddingHorizontal: 16,
  borderRadius: 25,
  marginLeft: 10,
},

viewText: {
  color: '#FFF',
  fontWeight: 'bold',
  fontSize: 14,
  textAlign: 'center',
},

  container: { flex: 1, padding: 16, backgroundColor: '#F5F7FA' },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 20 },

  message: { padding: 10, borderRadius: 8, marginBottom: 15, textAlign: 'center', fontWeight: '500' },
  success: { backgroundColor: '#DFF5E3', color: '#1B7A3C' },
  error: { backgroundColor: '#FDE2E2', color: '#A40000' },

  button: { borderWidth: 1, borderColor: '#5A2D0C', borderRadius: 30, padding: 12, marginBottom: 12 },
  buttonText: { color: '#000', textAlign: 'center' },

  uploadBtn: { backgroundColor: '#000', padding: 14, borderRadius: 30, marginTop: 10, alignItems: 'center' },
  uploadText: { color: '#FFF', fontWeight: '600' },

  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 10 },
  empty: { color: '#666', textAlign: 'center', marginTop: 10 },

  docButton: { backgroundColor: '#FFF', padding: 14, borderRadius: 12, marginBottom: 12, borderWidth: 1, borderColor: '#5A2D0C' },
  docText: { color: '#5A2D0C', fontWeight: 'bold', textAlign: 'center' },
});
