import * as DocumentPicker from 'expo-document-picker';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function AddGuideScreen() {

  const [title, setTitle] = useState('');
  const [file, setFile] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  // 📂 choisir PDF
  const pickFile = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: 'application/pdf',
      copyToCacheDirectory: true,
      multiple: false,
    });

    if (result.canceled) return;

    setFile(result.assets[0]);
  };

  // 🚀 upload API
  const uploadGuide = async () => {

    if (!title || !file) {
      Alert.alert("Erreur", "Titre et fichier sont obligatoires");
      return;
    }

    setLoading(true);

    const formData = new FormData();

    formData.append('title', title);

    formData.append('file', {
      uri: file.uri,
      name: file.name || 'guide.pdf',
      type: 'application/pdf',
    } as any);

    try {
      const response = await fetch(
        'https://talentmada.com/api/add_guide.php',
        {
          method: 'POST',
          body: formData,
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      const data = await response.json();

      if (data.success) {
        Alert.alert("Succès", "Guide ajouté avec succès");
        setTitle('');
        setFile(null);
      } else {
        Alert.alert("Erreur", data.error || "Échec upload");
      }

    } catch (error) {
      Alert.alert("Erreur", "Problème serveur");
    }

    setLoading(false);
  };

  return (
    <View style={{ padding: 20 }}>

      <Text style={{ fontSize: 22, fontWeight: 'bold', marginBottom: 20 }}>
        Ajouter un guide PDF
      </Text>

      {/* TITLE */}
      <TextInput
        placeholder="Titre du guide"
        value={title}
        onChangeText={setTitle}
        style={{
          borderWidth: 1,
          borderColor: '#ddd',
          padding: 12,
          borderRadius: 8,
          marginBottom: 15
        }}
      />

      {/* FILE */}
      <TouchableOpacity
        onPress={pickFile}
        style={{
          backgroundColor: '#0A2A52',
          padding: 12,
          borderRadius: 8,
          marginBottom: 10
        }}
      >
        <Text style={{ color: '#fff', textAlign: 'center' }}>
          {file ? "Changer le PDF" : "Choisir un PDF"}
        </Text>
      </TouchableOpacity>

      {file && (
        <Text style={{ marginBottom: 15, color: 'green' }}>
          📄 {file.name}
        </Text>
      )}

      {/* BUTTON UPLOAD */}
      <TouchableOpacity
        onPress={uploadGuide}
        disabled={loading}
        style={{
          backgroundColor: loading ? '#94A3B8' : '#16A34A',
          padding: 12,
          borderRadius: 8
        }}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={{ color: '#fff', textAlign: 'center', fontWeight: 'bold' }}>
            Ajouter le guide
          </Text>
        )}
      </TouchableOpacity>

    </View>
  );
}