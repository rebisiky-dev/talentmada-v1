import axios from 'axios';
import { router } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

type MessageType = {
  type: 'success' | 'error';
  text: string;
} | null;

export default function RegisterRecruteurScreen() {
  const [nom, setNom] = useState('');
  const [nomRecruteur, setNomRecruteur] = useState('');
  const [email, setEmail] = useState('');
  const [telephone, setTelephone] = useState('');
  const [password, setPassword] = useState('');

  const [message, setMessage] = useState<MessageType>(null);
  const [loading, setLoading] = useState(false);

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const isValidEmail = (value: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
  };

  const handleRegister = async () => {
    setMessage(null);

    if (
      !nom.trim() ||
      !nomRecruteur.trim() ||
      !email.trim() ||
      !telephone.trim() ||
      !password.trim()
    ) {
      setMessage({
        type: 'error',
        text: 'Veuillez remplir tous les champs.',
      });
      return;
    }

    if (!isValidEmail(email)) {
      setMessage({
        type: 'error',
        text: 'Adresse email invalide.',
      });
      return;
    }

    if (password.length < 6) {
      setMessage({
        type: 'error',
        text: 'Le mot de passe doit contenir au moins 6 caractères.',
      });
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        'https://talentmada.com/api/register-recruteur.php',
        {
          nom: nom.trim(),
          nomRecruteur: nomRecruteur.trim(),
          email: email.trim().toLowerCase(),
          telephone: telephone.trim(),
          motdepasse: password,
        }
      );

      if (response.data?.success) {
        const userId = response.data?.user_id;

        if (!userId) {
          setMessage({
            type: 'error',
            text: "Compte créé, mais l'identifiant utilisateur est introuvable.",
          });
          return;
        }

        setMessage({
          type: 'success',
          text: 'Compte créé avec succès. Redirection...',
        });

        timeoutRef.current = setTimeout(() => {
          router.replace({
            pathname: '/recruteur/suite-creation-compte',
            params: { user_id: String(userId) },
          });
        }, 1500);
      } else {
        setMessage({
          type: 'error',
          text: response.data?.message || 'Inscription échouée.',
        });
      }
    } catch (error: any) {
      console.log('ERREUR API:', error?.response?.data || error?.message || error);
      setMessage({
        type: 'error',
        text: 'Impossible de contacter le serveur.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 24}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <TouchableOpacity
            onPress={() => router.push('/')}
            activeOpacity={0.8}
            style={styles.logoWrapper}
          >
            <Image
              source={require('../../assets/logo.png')}
              style={styles.logo}
              resizeMode="contain"
            />
          </TouchableOpacity>

          <View style={styles.header}>
            <Text style={styles.badge}>Espace recruteur</Text>
            <Text style={styles.title}>Créer votre compte</Text>
            <Text style={styles.subtitle}>
              Rejoignez TalentMada et commencez à publier vos opportunités.
            </Text>
          </View>

          <View style={styles.card}>
            {message && (
              <Text
                style={[
                  styles.message,
                  message.type === 'success'
                    ? styles.successMessage
                    : styles.errorMessage,
                ]}
              >
                {message.text}
              </Text>
            )}

            <View style={styles.field}>
              <Text style={styles.label}>Entreprise</Text>
              <TextInput
                style={styles.input}
                placeholder="Nom de l’entreprise"
                placeholderTextColor="#9CA3AF"
                value={nom}
                onChangeText={setNom}
                returnKeyType="next"
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Responsable</Text>
              <TextInput
                style={styles.input}
                placeholder="Nom du recruteur"
                placeholderTextColor="#9CA3AF"
                value={nomRecruteur}
                onChangeText={setNomRecruteur}
                returnKeyType="next"
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Email professionnel</Text>
              <TextInput
                style={styles.input}
                placeholder="exemple@entreprise.com"
                placeholderTextColor="#9CA3AF"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="next"
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Téléphone</Text>
              <TextInput
                style={styles.input}
                placeholder="Téléphone"
                placeholderTextColor="#9CA3AF"
                value={telephone}
                onChangeText={setTelephone}
                keyboardType="phone-pad"
                returnKeyType="next"
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Mot de passe</Text>
              <TextInput
                style={styles.input}
                placeholder="Minimum 6 caractères"
                placeholderTextColor="#9CA3AF"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="done"
              />
            </View>

            <Pressable
              onPress={handleRegister}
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
                <Text style={styles.buttonText}>Créer mon compte</Text>
              )}
            </Pressable>

            <TouchableOpacity
              onPress={() => router.push('/(auth)/login')}
              activeOpacity={0.8}
            >
              <Text style={styles.loginText}>
                Déjà recruteur ?{' '}
                <Text style={styles.loginLink}>Se connecter</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const PRIMARY = '#111111';
const MUTED = '#6B7280';
const BORDER = '#E5E7EB';
const BG = '#F8FAFC';
const WHITE = '#FFFFFF';

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  flex: {
    flex: 1,
  },
  container: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 42,
    paddingBottom: 40,
  },
  logoWrapper: {
    alignItems: 'center',
    marginBottom: 18,
  },

  logo: {
    width: 150,
    height: 70,
  },

  header: {
    marginBottom: 24,
    alignItems: 'center',
  },

  badge: {
    fontSize: 12,
    fontWeight: '700',
    color: PRIMARY,
    backgroundColor: '#EEF2F7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    marginBottom: 14,
    overflow: 'hidden',
  },

  title: {
    fontSize: 30,
    fontWeight: '800',
    color: PRIMARY,
    textAlign: 'center',
    marginBottom: 8,
    letterSpacing: -0.6,
  },

  subtitle: {
    fontSize: 15,
    color: MUTED,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 10,
  },

  card: {
    backgroundColor: WHITE,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: BORDER,
  },

  message: {
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 16,
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },

  successMessage: {
    backgroundColor: '#ECFDF3',
    color: '#027A48',
  },

  errorMessage: {
    backgroundColor: '#FEF3F2',
    color: '#B42318',
  },

  field: {
    marginBottom: 14,
  },

  label: {
    fontSize: 13,
    fontWeight: '700',
    color: PRIMARY,
    marginBottom: 8,
    marginLeft: 2,
  },

  input: {
    height: 54,
    backgroundColor: '#FCFCFD',
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 16,
    paddingHorizontal: 16,
    fontSize: 15,
    color: PRIMARY,
  },

  button: {
    height: 56,
    backgroundColor: PRIMARY,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },

  buttonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },

  buttonDisabled: {
    opacity: 0.7,
  },

  buttonText: {
    color: WHITE,
    fontSize: 16,
    fontWeight: '700',
  },

  loginText: {
    marginTop: 18,
    textAlign: 'center',
    color: MUTED,
    fontSize: 14,
  },

  loginLink: {
    color: PRIMARY,
    fontWeight: '700',
  },
});