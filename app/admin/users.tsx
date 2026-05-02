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

const API = 'https://talentmada.com/api/admin/admin_users.php?key=...';
const UPDATE_API = 'https://talentmada.com/api/admin/admin_update_user.php?key=...';

type UserRole = 'admin' | 'recruteur' | 'candidat';

type User = {
  id: number;
  nom: string;
  email: string;
  telephone: string;
  role: UserRole;
  date_creation: string;
};

export default function AdminUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(API)
      .then(res => res.json())
      .then(json => {
        if (json.success) setUsers(json.users);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleAction = async (
    id: number,
    action: 'supprimer' | 'changer_role',
    role?: UserRole
  ) => {
    const body: any = { id, action };
    if (role) body.role = role;

    await fetch(UPDATE_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });

    setUsers(prev =>
      prev
        .map(u => (u.id === id && role ? { ...u, role } : u))
        .filter(u => (action === 'supprimer' ? u.id !== id : true))
    );
  };

  const getRoleStyle = (role: UserRole) => {
    switch (role) {
      case 'admin':
        return styles.roleAdmin;
      case 'recruteur':
        return styles.roleRecruteur;
      default:
        return styles.roleCandidat;
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>

        {/* HEADER */}
        <View style={styles.hero}>
          <View style={styles.heroIcon}>
            <Ionicons name="people-outline" size={22} color="#0F172A" />
          </View>

          <Text style={styles.title}>Utilisateurs</Text>
          <Text style={styles.subtitle}>
            Gérez les rôles et les accès de la plateforme
          </Text>
        </View>

        {/* CONTENT */}
        {loading ? (
          <ActivityIndicator size="large" color="#0F172A" />
        ) : users.length === 0 ? (
          <Text style={styles.empty}>Aucun utilisateur</Text>
        ) : (
          users.map(user => (
            <View key={user.id} style={styles.card}>

              {/* HEADER USER */}
              <View style={styles.cardHeader}>
                <Text style={styles.nom}>{user.nom}</Text>

                <View style={[styles.roleBadge, getRoleStyle(user.role)]}>
                  <Text style={styles.roleText}>{user.role}</Text>
                </View>
              </View>

              <Text style={styles.email}>{user.email}</Text>
              <Text style={styles.telephone}>{user.telephone}</Text>
              <Text style={styles.meta}>
                {new Date(user.date_creation).toLocaleDateString('fr-FR')}
              </Text>

              {/* ACTIONS */}
              <Text>Cliquer ici pour modifier le role : </Text>
              <View style={styles.actions}>
                <TouchableOpacity
                  style={styles.btn}
                  onPress={() => handleAction(user.id, 'changer_role', 'admin')}
                >
                  <Text style={styles.btnText}>Admin</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.btn}
                  onPress={() => handleAction(user.id, 'changer_role', 'recruteur')}
                >
                  <Text style={styles.btnText}>Recruteur</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.btn}
                  onPress={() => handleAction(user.id, 'changer_role', 'candidat')}
                >
                  <Text style={styles.btnText}>Candidat</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.btn, styles.delete]}
                  onPress={() => handleAction(user.id, 'supprimer')}
                >
                  <Text style={styles.btnDeleteText}>Supprimer</Text>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  nom: {
    fontWeight: '800',
    fontSize: 16,
    color: '#0F172A',
  },

  roleBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },

  roleText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '700',
  },

  roleAdmin: { backgroundColor: '#111111' },
  roleRecruteur: { backgroundColor: '#175CD3' },
  roleCandidat: { backgroundColor: '#667085' },

  email: {
    fontSize: 14,
    color: '#475467',
    marginTop: 4,
  },

  telephone: {
    fontSize: 14,
    color: '#475467',
  },

  meta: {
    fontSize: 12,
    color: '#98A2B3',
    marginTop: 6,
  },

  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },

  btn: {
    backgroundColor: '#F2F4F7',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
  },

  btnText: {
    fontWeight: '700',
    color: '#0F172A',
    fontSize: 13,
  },

  delete: {
    backgroundColor: '#FEF3F2',
  },

  btnDeleteText: {
    color: '#B42318',
    fontWeight: '700',
  },
});