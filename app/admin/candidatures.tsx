import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const API = 'https://talentmada.com/api/admin/candidatures.php?key=...';
const UPDATE_API = 'https://talentmada.com/api/admin/admin_update_candidature.php?key=...';

export default function AdminCandidatures() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(API)
      .then(res => res.json())
      .then(json => {
        if (json.success) setData(json.candidatures);
      })
      .finally(() => setLoading(false));
  }, []);

  const updateStatut = async (id: number, statut: string) => {
    await fetch(UPDATE_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, statut })
    });

    setData(prev =>
      prev.map(c => c.id === id ? { ...c, statut } : c)
    );
  };

  const voirCV = (id: number) => {
    Linking.openURL(`https://talentmada.com/api/admin/get-cv.php?id=${id}`);
  };

  const getStatusStyle = (statut: string) => {
    if (statut === 'acceptee') return styles.statusSuccess;
    if (statut === 'refusee') return styles.statusError;
    return styles.statusPending;
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>

        {/* HERO */}
        <View style={styles.hero}>
          <View style={styles.heroIcon}>
            <Ionicons name="document-text-outline" size={22} color="#0F172A" />
          </View>

          <Text style={styles.title}>Candidatures</Text>
          <Text style={styles.subtitle}>
            Gérez les candidatures et consultez les CV
          </Text>
        </View>

        {/* CONTENT */}
        {loading ? (
          <ActivityIndicator size="large" color="#0F172A" />
        ) : data.length === 0 ? (
          <Text style={styles.empty}>Aucune candidature</Text>
        ) : (
          data.map(item => (
            <View key={item.id} style={styles.card}>

              {/* HEADER */}
              <View style={styles.headerRow}>
                <Text style={styles.candidat}>{item.candidat}</Text>

                <View style={[styles.statusBadge, getStatusStyle(item.statut)]}>
                  <Text style={styles.statusText}>{item.statut}</Text>
                </View>
              </View>

              <Text style={styles.offre}>{item.offre}</Text>

              <Text style={styles.meta}>
                {new Date(item.date_candidature).toLocaleDateString('fr-FR')}
              </Text>

              {/* ACTIONS */}
              <View style={styles.actions}>

                <TouchableOpacity
                  style={[styles.btn, styles.accept]}
                  onPress={() => updateStatut(item.id, 'acceptee')}
                >
                  <Ionicons name="checkmark-outline" size={16} color="#027A48" />
                  <Text style={styles.btnText}>Accepter</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.btn, styles.refuse]}
                  onPress={() => updateStatut(item.id, 'refusee')}
                >
                  <Ionicons name="close-outline" size={16} color="#B42318" />
                  <Text style={styles.btnText}>Refuser</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.cvBtn}
                  onPress={() => voirCV(item.id)}
                >
                  <Ionicons name="document-outline" size={16} color="#175CD3" />
                  <Text style={styles.cvText}>Voir CV</Text>
                </TouchableOpacity>

              </View>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },

  container: {
    padding: 20,
    paddingBottom: 40,
  },

  hero: {
    marginBottom: 20,
  },

  heroIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },

  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#0F172A',
  },

  subtitle: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 4,
  },

  empty: {
    textAlign: 'center',
    color: '#64748B',
    marginTop: 40,
  },

  card: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E4E7EC',
  },

  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  candidat: {
    fontWeight: '800',
    fontSize: 16,
    color: '#0F172A',
  },

  offre: {
    fontSize: 14,
    color: '#175CD3',
    marginTop: 4,
  },

  meta: {
    fontSize: 12,
    color: '#98A2B3',
    marginTop: 6,
  },

  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },

  statusText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '700',
  },

  statusSuccess: {
    backgroundColor: '#027A48',
  },

  statusError: {
    backgroundColor: '#B42318',
  },

  statusPending: {
    backgroundColor: '#667085',
  },

  actions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },

  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: '#F2F4F7',
  },

  btnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F172A',
  },

  accept: {
    backgroundColor: '#ECFDF3',
  },

  refuse: {
    backgroundColor: '#FEF3F2',
  },

  cvBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EFF8FF',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 12,
  },

  cvText: {
    color: '#175CD3',
    fontWeight: '700',
    fontSize: 12,
  },
});