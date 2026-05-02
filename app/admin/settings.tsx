import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type Setting = {
  id: number;
  key: string;
  value: string;
  date_creation: string;
};

const API_GET = 'https://talentmada.com/api/admin/settings.php';
const API_UPDATE = 'https://talentmada.com/api/admin/update-setting.php';

export default function AdminSettings() {
  const [settings, setSettings] = useState<Setting[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const res = await fetch(API_GET);
      const json = await res.json();
      if (json.success) setSettings(json.data);
    } catch (err) {
      console.log('Erreur fetch settings:', err);
      setMessage('Erreur réseau');
    } finally {
      setLoading(false);
    }
  };

  const updateSetting = async (id: number, value: string) => {
    try {
      const res = await fetch(API_UPDATE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, value }),
      });
      const json = await res.json();
      if (json.success) {
        setSettings(prev =>
          prev.map(s => (s.id === id ? { ...s, value } : s))
        );
        setMessage('✅ Paramètre mis à jour');
      } else {
        setMessage(json.message || '❌ Impossible de mettre à jour');
      }
    } catch (err) {
      console.log('Erreur update setting:', err);
      setMessage('❌ Erreur réseau');
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Paramètres du site</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}

      {loading ? (
        <ActivityIndicator color="#5A2D0C" size="large" />
      ) : (
        settings.map(setting => (
          <View key={setting.id} style={styles.card}>
            <Text style={styles.key}>{setting.key}</Text>
            <TextInput
              style={styles.input}
              value={setting.value}
              onChangeText={text => updateSetting(setting.id, text)}
            />
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF', padding: 20 },
  title: { fontSize: 22, fontWeight: 'bold', color: '#5A2D0C', marginBottom: 15 },
  message: { textAlign: 'center', marginBottom: 10, color: '#E53935', fontWeight: '600' },
  card: {
    backgroundColor: '#F5F7FA',
    borderRadius: 12,
    padding: 15,
    marginBottom: 12,
  },
  key: { fontWeight: 'bold', color: '#000', marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: '#5A2D0C',
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
    color: '#111',
  },
});
