import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../src/context/AuthContext';

export default function PublierOffre() {
  const { user } = useAuth();

  const [titre, setTitre] = useState('');
  const [description, setDescription] = useState('');
  const [lieu, setLieu] = useState('');
  const [salaire, setSalaire] = useState('');
  const [entreprise, setEntreprise] = useState('');
  const [pays, setPays] = useState('');
  const [typeContrat, setTypeContrat] = useState('');

  const [pressed, setPressed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{
    text: string;
    type: 'error' | 'success';
  } | null>(null);

  const contrats = ['CDI', 'CDD', 'Alternance', 'Stage', 'Freelance'];

  const handleSubmit = async () => {
    if (!titre || !entreprise || !pays || !typeContrat) {
      setMessage({
        text: 'Titre, entreprise, pays et type de contrat sont obligatoires.',
        type: 'error',
      });
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      const response = await axios.post(
        'https://talentmada.com/api/recruteur/publier-offre.php',
        {
          id_recruteur: user?.id,
          titre,
          description,
          lieu,
          salaire,
          entreprise,
          pays,
          type_contrat: typeContrat,
        }
      );

      if (response.data.success) {
        setMessage({
          text: 'Offre publiée avec succès !',
          type: 'success',
        });

        setTitre('');
        setDescription('');
        setLieu('');
        setSalaire('');
        setEntreprise('');
        setPays('');
        setTypeContrat('');
      } else {
        setMessage({
          text: response.data.message || 'Erreur lors de la publication.',
          type: 'error',
        });
      }
    } catch (error) {
      console.error(error);
      setMessage({
        text: 'Impossible de contacter le serveur.',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.hero}>
          <View style={styles.heroIcon}>
            <Ionicons name="briefcase-outline" size={22} color="#0F172A" />
          </View>

          <Text style={styles.badge}>Recruteur</Text>
          <Text style={styles.title}>Publier une offre</Text>
          <Text style={styles.subtitle}>
            Rédigez une annonce claire et attractive pour attirer les meilleurs talents.
          </Text>
        </View>

        <View style={styles.card}>
          {message && (
            <View
              style={[
                styles.messageBox,
                message.type === 'error' ? styles.errorBox : styles.successBox,
              ]}
            >
              <Text
                style={[
                  styles.messageText,
                  message.type === 'error' ? styles.errorText : styles.successText,
                ]}
              >
                {message.text}
              </Text>
            </View>
          )}

          <View style={styles.field}>
            <Text style={styles.label}>Titre du poste</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: Développeur React Native"
              placeholderTextColor="#98A2B3"
              value={titre}
              onChangeText={setTitre}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Description</Text>
            <TextInput
              style={[styles.input, styles.textarea]}
              placeholder="Décrivez le poste, les missions et le profil recherché..."
              placeholderTextColor="#98A2B3"
              value={description}
              onChangeText={setDescription}
              multiline
              textAlignVertical="top"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Lieu</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: Antananarivo"
              placeholderTextColor="#98A2B3"
              value={lieu}
              onChangeText={setLieu}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Salaire</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: 1 500 000 Ar"
              placeholderTextColor="#98A2B3"
              value={salaire}
              onChangeText={setSalaire}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Entreprise</Text>
            <TextInput
              style={styles.input}
              placeholder="Nom de l’entreprise"
              placeholderTextColor="#98A2B3"
              value={entreprise}
              onChangeText={setEntreprise}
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
            <Text style={styles.label}>Type de contrat</Text>

            <View style={styles.contractContainer}>
              {contrats.map((c) => {
                const selected = typeContrat === c;

                return (
                  <TouchableOpacity
                    key={c}
                    style={[
                      styles.contractButton,
                      selected && styles.contractButtonSelected,
                    ]}
                    onPress={() => setTypeContrat(c)}
                    activeOpacity={0.85}
                  >
                    <Text
                      style={[
                        styles.contractText,
                        selected && styles.contractTextSelected,
                      ]}
                    >
                      {c}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <Pressable
            onPress={handleSubmit}
            onPressIn={() => setPressed(true)}
            onPressOut={() => setPressed(false)}
            style={[
              styles.button,
              pressed && styles.buttonPressed,
              loading && styles.buttonDisabled,
            ]}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>Publier l'offre</Text>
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
    alignItems: 'center',
    marginBottom: 10,
  },

  heroIcon: {
    width: 50,
    height: 50,
    borderRadius: 16,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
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
    marginBottom: 10,
  },

  title: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'center',
    letterSpacing: -0.7,
    marginBottom: 10,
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
    paddingTop: 14,
  },

  contractContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },

  contractButton: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 999,
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: '#FCFCFD',
  },

  contractButtonSelected: {
    backgroundColor: COLORS.text,
    borderColor: COLORS.text,
  },

  contractText: {
    color: COLORS.text,
    fontWeight: '700',
    fontSize: 14,
  },

  contractTextSelected: {
    color: '#FFFFFF',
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