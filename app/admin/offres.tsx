import { Ionicons } from '@expo/vector-icons';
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

const API = 'https://talentmada.com/api/admin/admin_offres.php?key=...';
const UPDATE_API = 'https://talentmada.com/api/admin/admin_update_offre.php?key=...';

export default function AdminOffres() {
  const [offres, setOffres] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOffres = async () => {
      try {
        const res = await fetch(API);
        const json = await res.json();
        if (json.success) setOffres(json.offres);
      } catch (e) {
        console.log("Erreur:", e);
      } finally {
        setLoading(false);
      }
    };
    fetchOffres();
  }, []);

  const handleAction = async (
    id: number,
    action: 'activer' | 'desactiver' | 'supprimer'
  ) => {
    try {
      await fetch(UPDATE_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, action })
      });

      setOffres(prev =>
        prev.filter(o => (action === 'supprimer' ? o.id !== id : true))
      );
    } catch (e) {
      console.log("Erreur:", e);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>

        {/* HERO */}
        <View style={styles.hero}>
          <View style={styles.heroIcon}>
            <Ionicons name="briefcase-outline" size={22} color="#0F172A" />
          </View>

          <Text style={styles.title}>Offres</Text>
          <Text style={styles.subtitle}>
            Gérez toutes les offres publiées
          </Text>
        </View>

        {/* CONTENT */}
        {loading ? (
          <ActivityIndicator size="large" color="#0F172A" />
        ) : offres.length === 0 ? (
          <Text style={styles.empty}>Aucune offre trouvée</Text>
        ) : (
          offres.map(item => (
            <View key={item.id} style={styles.card}>

              {/* HEADER */}
              <View style={styles.cardHeader}>
                <Text style={styles.titre}>{item.titre}</Text>
              </View>

              {/* META */}
              <Text style={styles.meta}>
                {new Date(item.date_publication).toLocaleDateString('fr-FR')} • {item.recruteur}
              </Text>

              {/* DESC */}
              <Text numberOfLines={3} style={styles.desc}>
                {item.description}
              </Text>

              <Text style={styles.details}>
                {item.lieu} • {item.salaire}
              </Text>

              {/* ACTIONS */}
              <View style={styles.actions}>
                <TouchableOpacity
                  style={[styles.btn, styles.activate]}
                  onPress={() => handleAction(item.id, 'activer')}
                >
                  <Ionicons name="checkmark-outline" size={16} color="#027A48" />
                  <Text style={styles.btnText}>Activer</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.btn, styles.deactivate]}
                  onPress={() => handleAction(item.id, 'desactiver')}
                >
                  <Ionicons name="pause-outline" size={16} color="#B54708" />
                  <Text style={styles.btnText}>Désactiver</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.btn, styles.delete]}
                  onPress={() => handleAction(item.id, 'supprimer')}
                >
                  <Ionicons name="trash-outline" size={16} color="#B42318" />
                  <Text style={styles.deleteText}>Supprimer</Text>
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

  cardHeader: {
    marginBottom: 6,
  },

  titre: {
    fontWeight: '800',
    fontSize: 16,
    color: '#0F172A',
  },

  meta: {
    fontSize: 12,
    color: '#98A2B3',
    marginBottom: 6,
  },

  desc: {
    fontSize: 13,
    color: '#475467',
    marginBottom: 6,
  },

  details: {
    fontSize: 13,
    color: '#667085',
    marginBottom: 10,
  },

  actions: {
    flexDirection: 'row',
    gap: 8,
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

  activate: {
    backgroundColor: '#ECFDF3',
  },

  deactivate: {
    backgroundColor: '#FFF6ED',
  },

  delete: {
    backgroundColor: '#FEF3F2',
  },

  deleteText: {
    color: '#B42318',
    fontWeight: '700',
    fontSize: 12,
  },
});