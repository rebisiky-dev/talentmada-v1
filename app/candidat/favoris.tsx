import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../src/context/AuthContext';

export default function FavorisScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [favorites, setFavorites] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const FAVORITES_KEY = `@favorites_${user?.id ?? 'guest'}`;

  const loadFavorites = async () => {
    try {
      setLoading(true);
      const stored = await AsyncStorage.getItem(FAVORITES_KEY);
      const data = stored ? JSON.parse(stored) : [];
      setFavorites(data);
    } catch (error) {
      console.log('Erreur chargement favoris:', error);
      setFavorites([]);
    } finally {
      setLoading(false);
    }
  };

  const removeFavorite = async (jobId: number) => {
    try {
      const updated = favorites.filter((item) => Number(item.id) !== Number(jobId));
      setFavorites(updated);
      await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
    } catch (error) {
      console.log('Erreur suppression favori:', error);
    }
  };

  useEffect(() => {
    loadFavorites();
  }, [user]);

  const renderItem = ({ item }: any) => (
    <TouchableOpacity
      activeOpacity={0.92}
      style={styles.card}
      onPress={() => router.push(`/jobs/${item.id}` as any)}
    >
      <View style={styles.cardTop}>
        <View style={styles.iconWrap}>
          <Ionicons name="briefcase-outline" size={18} color="#0F172A" />
        </View>

        <TouchableOpacity onPress={() => removeFavorite(item.id)}>
          <Ionicons name="heart" size={22} color="#DC2626" />
        </TouchableOpacity>
      </View>

      <Text style={styles.job} numberOfLines={2}>
        {item.titre}
      </Text>

      <Text style={styles.company} numberOfLines={1}>
        {item.entreprise}
      </Text>

      <View style={styles.metaRow}>
        <View style={styles.metaPill}>
          <Ionicons name="location-outline" size={14} color="#334155" />
          <Text style={styles.metaText}>{item.lieu || 'Non précisé'}</Text>
        </View>

        <View style={styles.metaPill}>
          <Ionicons name="document-text-outline" size={14} color="#334155" />
          <Text style={styles.metaText}>{item.type_contrat || 'Non précisé'}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.stateContainer}>
          <ActivityIndicator size="large" color="#111827" />
          <Text style={styles.stateText}>Chargement des favoris...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.hero}>
          <View style={styles.heroIcon}>
            <Ionicons name="heart-outline" size={22} color="#0F172A" />
          </View>
          <Text style={styles.title}>Mes favoris</Text>
          <Text style={styles.subtitle}>
            Retrouvez ici les offres que vous avez ajoutées en favoris.
          </Text>
        </View>

        <FlatList
          data={favorites}
          keyExtractor={(item, index) => String(item.id ?? index)}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <View style={styles.emptyIconWrap}>
                <Ionicons name="heart-dislike-outline" size={28} color="#64748B" />
              </View>
              <Text style={styles.emptyTitle}>Aucun favori</Text>
              <Text style={styles.emptySubtitle}>
                Les offres ajoutées avec le cœur apparaîtront ici.
              </Text>
            </View>
          }
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F8FAFC' },
  container: { flex: 1, paddingHorizontal: 20, paddingTop: 12 },
  hero: { marginBottom: 18 },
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
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 21,
    color: '#64748B',
  },
  listContent: {
    paddingBottom: Platform.OS === 'ios' ? 120 : 110,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    alignItems: 'center',
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  job: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 6,
  },
  company: {
    fontSize: 14,
    color: '#475569',
    fontWeight: '600',
    marginBottom: 12,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
    marginBottom: 8,
  },
  metaText: {
    marginLeft: 6,
    fontSize: 12,
    color: '#334155',
    fontWeight: '600',
  },
  stateContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stateText: {
    marginTop: 12,
    fontSize: 14,
    color: '#64748B',
  },
  emptyWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 40,
    paddingHorizontal: 20,
  },
  emptyIconWrap: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 14,
    lineHeight: 21,
    color: '#64748B',
    textAlign: 'center',
  },
});