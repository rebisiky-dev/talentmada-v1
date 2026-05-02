import * as Linking from 'expo-linking';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '../../src/context/AuthContext';

const API = 'https://talentmada.com/api/recruteur/candidatures.php';
const API_UPDATE = 'https://talentmada.com/api/recruteur/update-candidature.php';
const BASE_UPLOAD_URL = 'https://talentmada.com/api/uploads/';

type Candidature = {
  id: number;
  id_candidat: number;
  candidat_nom: string;
  candidat_email: string;
  offre: string;
  statut: 'en_attente' | 'acceptee' | 'refusee';
  date_candidature: string;
  cv: string | null;
  message_accompagnement: string | null;
  message_recruteur?: string | null;
};

const openCv = async (cvFile: string | null) => {
  try {
    if (!cvFile) {
      Alert.alert('CV indisponible', 'Aucun CV associé à cette candidature.');
      return;
    }

    const url = `${BASE_UPLOAD_URL}${cvFile}`;
    const canOpen = await Linking.canOpenURL(url);

    if (!canOpen) {
      Alert.alert('Erreur', "Impossible d'ouvrir ce CV.");
      return;
    }

    await Linking.openURL(url);
  } catch (error) {
    Alert.alert('Erreur', "Impossible d'ouvrir ce CV.");
  }
};

export default function CandidaturesRecruteur() {
  const { user } = useAuth();
  const [data, setData] = useState<Candidature[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [replyMap, setReplyMap] = useState<Record<number, string>>({});

  useEffect(() => {
    if (!user?.id) return;

    const fetchCandidatures = async () => {
      try {
        setLoading(true);

        const res = await fetch(`${API}?id_recruteur=${user.id}`);
        const json = await res.json();

        if (json.success) {
          const candidatures = Array.isArray(json.candidatures) ? json.candidatures : [];
          setData(candidatures);
          console.log(candidatures);

          const initialReplies: Record<number, string> = {};
          candidatures.forEach((item: Candidature) => {
            initialReplies[item.id] = item.message_recruteur || '';
          });
          setReplyMap(initialReplies);
        } else {
          setData([]);
        }
      } catch (error) {
        console.error('Erreur chargement candidatures:', error);
        Alert.alert('Erreur', 'Impossible de charger les candidatures.');
        setData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchCandidatures();
  }, [user]);

  const updateStatut = async (
    id: number,
    statut: 'en_attente' | 'acceptee' | 'refusee'
  ) => {
    try {
      setUpdatingId(id);

      const message_recruteur = (replyMap[id] || '').trim();

      const res = await fetch(API_UPDATE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, statut, message_recruteur }),
      });

      const json = await res.json();

      if (!json.success) {
        throw new Error(json.message || 'Erreur lors de la mise à jour.');
      }

      setData(prev =>
        prev.map(c =>
          c.id === id
            ? { ...c, statut, message_recruteur }
            : c
        )
      );

      Alert.alert('Succès', 'La candidature a bien été mise à jour.');
    } catch (error: any) {
      console.error('Erreur update statut:', error);
      Alert.alert('Erreur', error?.message || 'Impossible de mettre à jour la candidature.');
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusLabel = (statut: Candidature['statut']) => {
    if (statut === 'acceptee') return 'Acceptée';
    if (statut === 'refusee') return 'Refusée';
    return 'En attente';
  };

  const getStatusColor = (statut: Candidature['statut']) => {
    if (statut === 'acceptee') return '#16A34A';
    if (statut === 'refusee') return '#DC2626';
    return '#D97706';
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Candidatures reçues</Text>

      {loading ? (
        <ActivityIndicator color="#5A2D0C" />
      ) : data.length === 0 ? (
        <Text style={styles.empty}>Aucune candidature reçue</Text>
      ) : (
        data.map(item => (
          <View key={item.id} style={styles.card}>
            <Text style={styles.candidat}>{item.candidat_nom}</Text>
            <Text style={styles.email}>{item.candidat_email}</Text>
            <Text style={styles.offre}>{item.offre}</Text>

            <View
              style={[
                styles.badge,
                { backgroundColor: `${getStatusColor(item.statut)}20` },
              ]}
            >
              <Text style={[styles.badgeText, { color: getStatusColor(item.statut) }]}>
                {getStatusLabel(item.statut)}
              </Text>
            </View>

            <Text style={styles.meta}>📅 {item.date_candidature}</Text>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Message du candidat</Text>
              <Text style={styles.messageText}>
                {item.message_accompagnement?.trim()
                  ? item.message_accompagnement
                  : 'Aucun message d’accompagnement.'}
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Réponse au candidat</Text>
              <TextInput
                style={styles.input}
                multiline
                placeholder="Écrivez une suite à donner au candidat..."
                value={replyMap[item.id] || ''}
                onChangeText={(text) =>
                  setReplyMap(prev => ({ ...prev, [item.id]: text }))
                }
              />
            </View>

            <TouchableOpacity
              style={styles.cvBtn}
              onPress={() => openCv(item.cv)}
            >
              <Text style={styles.cvText}>
                {item.cv ? 'Voir CV' : 'CV indisponible'}
              </Text>
            </TouchableOpacity>

            <View style={styles.actionsColumn}>
              <TouchableOpacity
                style={[styles.actionBtn, styles.pending, updatingId === item.id && styles.disabledBtn]}
                onPress={() => updateStatut(item.id, 'en_attente')}
                disabled={updatingId === item.id}
              >
                <Text style={styles.actionText}>Mettre en attente</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionBtn, styles.accept, updatingId === item.id && styles.disabledBtn]}
                onPress={() => updateStatut(item.id, 'acceptee')}
                disabled={updatingId === item.id}
              >
                <Text style={styles.actionText}>Accepter</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionBtn, styles.refuse, updatingId === item.id && styles.disabledBtn]}
                onPress={() => updateStatut(item.id, 'refusee')}
                disabled={updatingId === item.id}
              >
                <Text style={styles.actionText}>Refuser</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  content: {
    padding: 20,
    paddingBottom: 10,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#111827',
  },
  empty: {
    textAlign: 'center',
    color: '#777',
    marginTop: 40,
  },
  card: {
    backgroundColor: '#F5F7FA',
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
  },
  candidat: {
    fontWeight: 'bold',
    fontSize: 16,
    color: '#000',
  },
  email: {
    fontSize: 13,
    color: '#475569',
    marginTop: 4,
  },
  offre: {
    fontSize: 14,
    marginTop: 8,
    color: '#111827',
    fontWeight: '600',
  },
  meta: {
    fontSize: 12,
    color: '#666',
    marginTop: 8,
  },
  badge: {
    alignSelf: 'flex-start',
    marginTop: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  section: {
    marginTop: 14,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 12,
  },
  sectionTitle: {
    fontWeight: '700',
    fontSize: 13,
    color: '#111827',
    marginBottom: 6,
  },
  messageText: {
    fontSize: 14,
    lineHeight: 20,
    color: '#475569',
  },
  input: {
    minHeight: 100,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    color: '#0F172A',
    textAlignVertical: 'top',
    backgroundColor: '#FFF',
  },
  cvBtn: {
    marginTop: 12,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#5A2D0C',
    alignItems: 'center',
    backgroundColor: '#FFF',
  },
  cvText: {
    color: '#5A2D0C',
    fontWeight: '600',
    fontSize: 14,
  },
  actionsColumn: {
    marginTop: 12,
    gap: 10,
  },
  actionBtn: {
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  pending: {
    backgroundColor: '#F59E0B',
  },
  accept: {
    backgroundColor: '#2ECC71',
  },
  refuse: {
    backgroundColor: '#E74C3C',
  },
  disabledBtn: {
    opacity: 0.6,
  },
  actionText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
});