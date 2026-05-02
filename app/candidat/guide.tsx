import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Linking,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

export default function GuidesScreen() {
  const [loading, setLoading] = useState(true);
  const [guides, setGuides] = useState<any[]>([]);

  // 🔥 fetch serveur distant
  const fetchGuides = async () => {
    try {
      const res = await fetch('https://talentmada.com/api/guide.php');
      const data = await res.json();
      setGuides(data);
    } catch (e) {
      console.log('Erreur API guides', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGuides();
  }, []);

  // 📄 ouvrir PDF
  const openPdf = (url: string) => {
    Linking.openURL(url);
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#0A2A52" />
      </View>
    );
  }

  return (
    <View style={styles.container}>

      <Text style={styles.title}>📘 Guides disponibles</Text>

      <FlatList
        data={guides}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ paddingBottom: 30 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => openPdf(item.file_url)}
          >
            <Ionicons name="document-text-outline" size={28} color="#0A2A52" />

            <View style={{ marginLeft: 12, flex: 1 }}>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardSub}>Cliquer pour ouvrir PDF</Text>
            </View>

            <Ionicons name="chevron-forward" size={22} color="#94A3B8" />
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    padding: 15,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#0A2A52',
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
  },
  cardSub: {
    fontSize: 12,
    color: '#94A3B8',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});