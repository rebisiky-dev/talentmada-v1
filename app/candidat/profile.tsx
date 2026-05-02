import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../src/context/AuthContext';

export default function ProfilCandidatScreen() {
  const { user } = useAuth();
  const router = useRouter();

  const nom = user?.nom ?? 'Dior Jules Tsiavinolo';
  const email = user?.email ?? 'Aucune adresse mail';

  const initials = nom
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
const MenuItem = ({
  icon,
  label,
  badge,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  badge?: string | number;
  onPress?: () => void;
}) => (
  <TouchableOpacity style={styles.menuItem} onPress={onPress} activeOpacity={0.9}>
    <View style={styles.menuLeft}>
      <View style={styles.menuIconWrap}>
        <Ionicons name={icon} size={18} color="#0F172A" />
      </View>
      <Text style={styles.menuText}>{label}</Text>
    </View>

    <View style={styles.menuRight}>
      {badge ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{badge}</Text>
        </View>
      ) : null}
      <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
    </View>
  </TouchableOpacity>
);

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <View style={styles.hero}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials || 'C'}</Text>
            </View>

            <View style={styles.heroText}>
              <Text style={styles.name}>{nom}</Text>
              <Text style={styles.email}>{email}</Text>

              <View style={styles.profileBadge}>
                <Ionicons name="person-outline" size={14} color="#334155" />
                <Text style={styles.profileBadgeText}>Profil candidat</Text>
              </View>
            </View>
          </View>

          <View style={styles.infoCard}>
            <Text style={styles.infoTitle}>Mon espace</Text>
            <Text style={styles.infoSubtitle}>
              Gérez vos documents, vos informations personnelles et vos préférences.
            </Text>
          </View>

          <View style={styles.grid}>
            <ProfileCard
            icon="document-text-outline"
            title="Mes CV"
            subtitle="Ajouter et gérer mon CV"
            onPress={() => router.replace('/candidat/mes-cv')}
            />

            <ProfileCard
            icon="person-outline"
            title="Mes infos"
            subtitle="Modifier vos coordonnées"
            done
            onPress={() => router.replace('/candidat/mes-infos')}
            />

            <ProfileCard
            icon="folder-open-outline"
            title="Mes dossiers"
            subtitle="Ajouter vos différents dossiers dans cet espace"
            onPress={() => router.replace('/candidat/dossiers')}
            />

            <ProfileCard
            icon="book-outline"
            title="Guide de projets"
            subtitle="Retrouvez ici les guides de projet mis à votre disposition"
            done
            onPress={() => router.replace('/candidat/guide')}
            />


          <View style={styles.menu}>
            <Text style={styles.sectionTitle}>Préférences</Text>
          <MenuItem
  icon="heart-outline"
  label="Mes favoris"
  onPress={() => router.push('/candidat/favoris')}
/>

<MenuItem
  icon="settings-outline"
  label="Paramètres"
  onPress={() => router.push('/candidat/modifier-mot-de-passe')}
/>

          </View>
        </View>      
       </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const ProfileCard = ({
  icon,
  title,
  subtitle,
  done,
  warning,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  done?: boolean;
  warning?: boolean;
  onPress?: () => void;
}) => (
  <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.92}>
    <View style={styles.cardIconWrap}>
      <Ionicons name={icon} size={20} color="#0F172A" />
    </View>

    <Text style={styles.cardTitle}>{title}</Text>
    <Text style={styles.cardSubtitle}>{subtitle}</Text>

    {done && (
      <Ionicons
        name="checkmark-circle"
        size={20}
        color="#22C55E"
        style={styles.statusIcon}
      />
    )}

    {warning && (
      <Ionicons
        name="alert-circle"
        size={20}
        color="#F59E0B"
        style={styles.statusIcon}
      />
    )}
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  menu: {
  width: '100%',
  alignSelf: 'stretch',
  backgroundColor: '#FFFFFF',
  borderRadius: 20,
  padding: 16,
  borderWidth: 1,
  borderColor: '#E4E7EC',
  marginTop: 16,
},
  flex: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollContent: {
    paddingBottom: Platform.OS === 'ios' ? 120 : 110,
  },
  container: {
    paddingHorizontal: 20,
    paddingTop: 12,
      paddingBottom: Platform.OS === 'ios' ? 120 : 110,

  },

  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 24,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  avatarText: {
    fontWeight: '800',
    fontSize: 22,
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  heroText: {
    flex: 1,
  },
  name: {
    fontSize: 24,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  email: {
    fontSize: 14,
    color: '#64748B',
    marginBottom: 10,
  },
  profileBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E2E8F0',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  profileBadgeText: {
    marginLeft: 6,
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
  },

  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOpacity: 0.04,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
    marginBottom: 18,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 4,
  },
  infoSubtitle: {
    fontSize: 13,
    lineHeight: 20,
    color: '#64748B',
  },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  card: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOpacity: 0.04,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
    position: 'relative',
    minHeight: 148,
  },
  cardIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    fontWeight: '800',
    fontSize: 15,
    color: '#0F172A',
    marginBottom: 6,
  },
  cardSubtitle: {
    fontSize: 13,
    lineHeight: 19,
    color: '#64748B',
  },
  statusIcon: {
    position: 'absolute',
    top: 14,
    right: 14,
  },

  menuCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOpacity: 0.04,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 4,
    paddingTop: 6,
    paddingHorizontal: 2,
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: 62,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  menuIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0F172A',
  },
  menuRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  badge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#111827',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  badgeText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '800',
  },
});