import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useAuth } from '../../src/context/AuthContext';

const API = 'https://talentmada.com/api/get_replied_candidatures_recruteur.php';

type Item = {
  id_candidat: number;
  id_offre: string;
  id_candidatures: string;
  candidat_nom: string;
  last_message: string;
  last_date: string;
};

export default function InboxRecruteurScreen() {
  const { user } = useAuth();

  const [data, setData] = useState<Item[]>([]);
  const [loading, setLoading] = useState(false);

  /* ================= FETCH ================= */
  const load = async () => {
    try {
      if (!user?.id) return;

      setLoading(true);

      const res = await fetch(
        `${API}?recruteur_id=${user.id}`
      );

      const json = await res.json();
      console.log(user.id);
      console.log("📦 API RECRUTEUR RESPONSE =>", json);

      if (json.success) {
        setData(json.data || []);
      } else {
        setData([]);
      }

      setLoading(false);
    } catch (e) {
      console.log("🔥 FETCH ERROR =>", e);
      setLoading(false);
    }
  };

  /* ================= INIT ================= */
  useEffect(() => {
    if (user?.id) {
      load();
    }
  }, [user]);

  /* ================= ITEM ================= */
  const renderItem = ({ item }: { item: Item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() =>
        router.push({
          pathname: 'recruteur/chat-recruteur2',
          params: {
            candidat_id: item.id_candidat,
            offre_id: item.id_offre,
            candidature_id: item.id_candidatures,
            recruteur_id :user?.id
          },
        })
      }
    >
      <View style={styles.avatar}>
        <Ionicons name="person" size={20} color="#fff" />
      </View>

      <View style={{ flex: 1 }}>
        <Text style={styles.name}>
          {item.candidat_nom}
        </Text>

        <Text style={styles.msg} numberOfLines={1}>
          {item.last_message}
        </Text>

        <Text style={styles.offer}>
          {item.last_date}
        </Text>
      </View>

      <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
    </TouchableOpacity>
  );

  /* ================= LOADING ================= */
  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={{ textAlign: 'center', marginTop: 40 }}>
          Chargement...
        </Text>
      </View>
    );
  }

  /* ================= UI ================= */
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Messages candidats</Text>

      <FlatList
        data={data}
        keyExtractor={(item, index) => item.id_candidatures + index}
        renderItem={renderItem}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        ListEmptyComponent={
          <Text style={{ textAlign: 'center', marginTop: 40 }}>
            Aucun message pour le moment
          </Text>
        }
      />
    </View>
  );
}

/* ================= STYLE ================= */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
  },

  title: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 16,
    color: '#0F172A',
  },

  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 14,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },

  avatar: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#16A34A',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },

  name: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },

  msg: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
  },

  offer: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 2,
  },
});