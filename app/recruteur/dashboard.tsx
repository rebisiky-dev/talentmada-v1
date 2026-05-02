import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../src/context/AuthContext';

const API_DASHBOARD = 'https://talentmada.com/api/recruteur/dashboard.php';

export default function DashboardRecruteur() {
  const { user, logout } = useAuth();

  const [stats, setStats] = useState({ nbOffres: 0, candidatures: 0 });
  const [recentes, setRecentes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchDashboard = async () => {
      if (!user?.id) return;

      try {
        const res = await fetch(`${API_DASHBOARD}?id_recruteur=${user.id}`);
        const data = await res.json();

        if (data.success) {
          setStats({
            nbOffres: data.nbOffres ?? 0,
            candidatures: data.totalCandidatures ?? 0,
          });
          setRecentes(data.dernieres_candidatures ?? []);
        } else {
          setMessage(data.message);
        }
      } catch (err) {
        setMessage('Erreur réseau');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [user]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>

        {/* HERO */}
        <View style={styles.hero}>
          <View style={styles.heroIcon}>
            <Ionicons name="grid-outline" size={22} color="#0F172A" />
          </View>

          <Text style={styles.title}>
            Bonjour, {user?.nom ?? 'Recruteur'}
          </Text>

          <Text style={styles.subtitle}>
            Gérez vos offres et vos candidatures facilement.
          </Text>

          <TouchableOpacity
            style={styles.logoutButton}
            onPress={() => {
              logout();
              router.replace('/(auth)/login');
            }}
          >
            <Ionicons name="log-out-outline" size={18} color="#0F172A" />
          </TouchableOpacity>
        </View>

        {/* MESSAGE */}
        {!!message && (
          <View style={styles.messageBox}>
            <Text style={styles.messageText}>{message}</Text>
          </View>
        )}

        {/* STATS */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Ionicons name="briefcase-outline" size={22} color="#0F172A" />
            <Text style={styles.statLabel}>Offres</Text>
            {loading ? <ActivityIndicator /> : <Text style={styles.statValue}>{stats.nbOffres}</Text>}
          </View>

          <View style={styles.statCard}>
            <Ionicons name="people-outline" size={22} color="#0F172A" />
            <Text style={styles.statLabel}>Candidatures</Text>
            {loading ? <ActivityIndicator /> : <Text style={styles.statValue}>{stats.candidatures}</Text>}
          </View>
        </View>

        {/* ACTIONS RAPIDES */}
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => router.push('/recruteur/mes-offres')}
          >
            <Ionicons name="list-outline" size={20} color="#0F172A" />
            <Text style={styles.actionText}>Mes offres</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => router.push('/recruteur/candidatures')}
          >
            <Ionicons name="people-outline" size={20} color="#0F172A" />
            <Text style={styles.actionText}>Candidatures</Text>
          </TouchableOpacity>
        </View>

        {/* CANDIDATURES */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Dernières candidatures</Text>

          {loading ? (
            <ActivityIndicator />
          ) : recentes.length === 0 ? (
            <Text style={styles.emptyText}>Aucune candidature</Text>
          ) : (
            recentes.slice(0, 3).map((c) => (
              <TouchableOpacity
                key={c.id}
                style={styles.jobCard}
                onPress={() => router.push('/recruteur/candidatures')}
              >
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>
                    {c.nom?.charAt(0)?.toUpperCase()}
                  </Text>
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={styles.jobTitle}>{c.titre}</Text>
                  <Text style={styles.jobCompany}>{c.nom}</Text>
                  <Text style={styles.jobMeta}>
                    {c.entreprise} • {c.type_contrat}
                  </Text>
                </View>

                <Ionicons name="chevron-forward" size={20} color="#98A2B3" />
              </TouchableOpacity>
            ))
          )}
        </View>

        {/* CONSEIL */}
        <View style={styles.tipCard}>
          <Ionicons name="bulb-outline" size={22} color="#0F172A" />
          <Text style={styles.tipText}>
            Publiez des offres claires pour attirer les meilleurs talents.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F8FAFC' },
  container: { flex: 1 },
  content: { padding: 20 },

  hero: { marginBottom: 20 },
  heroIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },

  title: { fontSize: 26, fontWeight: '800', color: '#0F172A' },
  subtitle: { fontSize: 14, color: '#64748B', marginTop: 4 },

  logoutButton: {
    position: 'absolute',
    right: 0,
    top: 0,
    backgroundColor: '#FFF',
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E4E7EC',
  },

  messageBox: {
    backgroundColor: '#FEF3F2',
    padding: 12,
    borderRadius: 12,
    marginBottom: 15,
  },
  messageText: { textAlign: 'center', color: '#B42318', fontWeight: '600' },

  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  statCard: {
    flex: 1,
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E4E7EC',
  },
  statLabel: { fontSize: 13, color: '#64748B', marginTop: 6 },
  statValue: { fontSize: 24, fontWeight: '800', color: '#0F172A' },

  quickActions: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  actionCard: {
    flex: 1,
    backgroundColor: '#FFF',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E4E7EC',
    alignItems: 'center',
  },
  actionText: { marginTop: 6, fontWeight: '700', color: '#0F172A' },

  sectionCard: {
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E4E7EC',
    marginBottom: 20,
  },

  sectionTitle: { fontSize: 16, fontWeight: '800', marginBottom: 10 },

  jobCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },

  avatar: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  avatarText: { color: '#FFF', fontWeight: '800' },

  jobTitle: { fontWeight: '700', color: '#0F172A' },
  jobCompany: { color: '#175CD3', fontSize: 13 },
  jobMeta: { color: '#64748B', fontSize: 12 },

  emptyText: { color: '#64748B' },

  tipCard: {
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 18,
    flexDirection: 'row',
    gap: 10,
  },

  tipText: { flex: 1, color: '#64748B' },
});