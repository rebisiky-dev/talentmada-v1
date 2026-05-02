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

const API_CANDIDATURES = 'https://talentmada.com/api/candidatures/candidatures.php';

export default function DashboardCandidat() {
  const { user, logout } = useAuth();
  const [candidatures, setCandidatures] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchCandidatures = async () => {
      if (!user?.id) return;

      setLoading(true);
      try {
        const response = await fetch(`${API_CANDIDATURES}?id_candidat=${user.id}`);
        const data = await response.json();

        if (data.success) {
          setCandidatures(data.candidatures);
        } else {
          setCandidatures([]);
        }
      } catch (error) {
        console.log('Erreur:', error);
        setCandidatures([]);
      } finally {
        setLoading(false);
      }
    };

    fetchCandidatures();
  }, [user]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>

        {/* HERO */}
        <View style={styles.hero}>
          <View style={styles.heroIcon}>
            <Ionicons name="person-outline" size={22} color="#0F172A" />
          </View>

          <Text style={styles.title}>
            Bonjour, {user?.nom ?? 'Candidat'}
          </Text>

          <Text style={styles.subtitle}>
            Suivez vos candidatures et restez informé de leur évolution.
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

        {/* STATS */}
        <View style={styles.statCard}>
          <Ionicons name="briefcase-outline" size={22} color="#0F172A" />
          <Text style={styles.statLabel}>Candidatures envoyées</Text>

          {loading ? (
            <ActivityIndicator />
          ) : (
            <Text style={styles.statValue}>{candidatures.length}</Text>
          )}
        </View>

        {/* ACTION RAPIDE */}
        <TouchableOpacity
          style={styles.actionCard}
          onPress={() => router.push('/candidat/candidatures')}
        >
          <Ionicons name="list-outline" size={20} color="#0F172A" />
          <Text style={styles.actionText}>Voir toutes mes candidatures</Text>
        </TouchableOpacity>

        {/* DERNIÈRES CANDIDATURES */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Récentes</Text>

          {loading ? (
            <ActivityIndicator />
          ) : candidatures.length === 0 ? (
            <Text style={styles.emptyText}>Aucune candidature</Text>
          ) : (
            candidatures.slice(0, 3).map((c) => (
              <TouchableOpacity
                key={c.id}
                style={styles.jobCard}
                onPress={() => router.push('/candidat/candidatures')}
              >
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>
                    {c.entreprise?.charAt(0)?.toUpperCase()}
                  </Text>
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={styles.jobTitle}>{c.titre}</Text>
                  <Text style={styles.jobCompany}>{c.entreprise}</Text>

                  <Text style={styles.jobMeta}>
                    {c.statut} • {new Date(c.date_candidature).toLocaleDateString('fr-FR')}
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
            Mettez à jour votre CV pour augmenter vos chances d’être recruté.
          </Text>
        </View>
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
    flex: 1,
  },

  content: {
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

  statCard: {
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E4E7EC',
    marginBottom: 15,
  },

  statLabel: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 6,
  },

  statValue: {
    fontSize: 26,
    fontWeight: '800',
    color: '#0F172A',
  },

  actionCard: {
    backgroundColor: '#FFF',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E4E7EC',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 20,
  },

  actionText: {
    fontWeight: '700',
    color: '#0F172A',
  },

  sectionCard: {
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E4E7EC',
    marginBottom: 20,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 10,
  },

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

  avatarText: {
    color: '#FFF',
    fontWeight: '800',
  },

  jobTitle: {
    fontWeight: '700',
    color: '#0F172A',
  },

  jobCompany: {
    color: '#175CD3',
    fontSize: 13,
  },

  jobMeta: {
    color: '#64748B',
    fontSize: 12,
  },

  emptyText: {
    color: '#64748B',
  },

  tipCard: {
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 18,
    flexDirection: 'row',
    gap: 10,
  },

  tipText: {
    flex: 1,
    color: '#64748B',
  },
});