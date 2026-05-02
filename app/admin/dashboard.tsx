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
const API_STATS =
  'https://talentmada.com/api/admin/stats.php?key=talentmada_admin_2026_prochegustavesamborymihetsiketsikyfaramalalamihetsikyabysofinyiorebisikyjeanmarieniterakyteloRoussinLazakelyTsymanaMbalyvazaharoamipetrakyambohitsabomampirafyroatelosamivavahyipetrahandraha';

type UserItem = {
  id: number;
  nom: string;
  email: string;
  role: 'admin' | 'recruteur' | 'candidat';
  date_creation: string;
};

type AdminStats = {
  users: number;
  admins: number;
  recruteurs: number;
  candidats: number;
  offres: number;
  candidatures: number;
  dossiers_candidat: number;
  profils_recruteur: number;
  offres_mois: number;
  candidatures_mois: number;
};

type Analytics = {
  derniers_inscrits: UserItem[];
  derniers_recruteurs: UserItem[];
  derniers_candidats: UserItem[];
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [analytics, setAnalytics] = useState<Analytics>({
    derniers_inscrits: [],
    derniers_recruteurs: [],
    derniers_candidats: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const res = await fetch(API_STATS);
      const json = await res.json();

      if (json.success) {
        setStats(json.data);
        setAnalytics(json.analytics || {
          derniers_inscrits: [],
          derniers_recruteurs: [],
          derniers_candidats: [],
        });
      }
    } catch (e) {
      console.log('Erreur stats admin', e);
    } finally {
      setLoading(false);
    }
  };

  const formatDateFR = (dateString: string) => {
    const date = new Date(dateString.replace(' ', 'T'));
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.loader}>
        <ActivityIndicator size="large" color="#0F172A" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={styles.heroIcon}>
            <Ionicons name="shield-checkmark-outline" size={22} color="#0F172A" />
          </View>

          <Text style={styles.title}>Dashboard Admin</Text>
          <Text style={styles.subtitle}>
            Vue globale et analytics de la plateforme Talent Mada
          </Text>
        </View>

        <View style={styles.quickActions}>
          <ActionCard
            icon="people-outline"
            label="Utilisateurs"
            onPress={() => router.push('/admin/users')}
          />
          <ActionCard
            icon="briefcase-outline"
            label="Offres"
            onPress={() => router.push('/admin/offres')}
          />
          <ActionCard
            icon="document-text-outline"
            label="Candidatures"
            onPress={() => router.push('/admin/candidatures')}
          />
          
          

        </View>

        <View style={styles.grid}>

    <ProfileCard
      icon="card-outline"
      title="Abonnements & Plans"
      subtitle="Gérez les tarifs (Basic / Pro), offres internationales et accès premium"
      done
      onPress={() => router.push('/admin/plans')}
    />

    <ProfileCard
      icon="shield-checkmark-outline"
      title="Validation paiements"
      subtitle="Approuvez les abonnements et activez les comptes PRO"
      done
      onPress={() => router.push('/admin/payments')}
    />
  </View>


        <View style={styles.grid}>
          <StatCard icon="people-outline" label="Utilisateurs" value={stats?.users ?? 0} />
          <StatCard icon="shield-outline" label="Admins" value={stats?.admins ?? 0} />
          <StatCard icon="business-outline" label="Recruteurs" value={stats?.recruteurs ?? 0} />
          <StatCard icon="person-outline" label="Candidats" value={stats?.candidats ?? 0} />
          <StatCard icon="briefcase-outline" label="Offres" value={stats?.offres ?? 0} />
          <StatCard icon="document-text-outline" label="Candidatures" value={stats?.candidatures ?? 0} />
          <StatCard icon="folder-open-outline" label="Dossiers candidat" value={stats?.dossiers_candidat ?? 0} />
          <StatCard icon="storefront-outline" label="Profils recruteur" value={stats?.profils_recruteur ?? 0} />
        </View>

        <View style={styles.analyticsRow}>
          <MiniCard
            icon="calendar-outline"
            label="Offres ce mois"
            value={stats?.offres_mois ?? 0}
          />
          <MiniCard
            icon="today-outline"
            label="Candidatures ce mois"
            value={stats?.candidatures_mois ?? 0}
          />
        </View>

        <SectionListCard
          title="Derniers inscrits"
          items={analytics.derniers_inscrits}
          emptyText="Aucun inscrit récent"
          formatDateFR={formatDateFR}
        />

        <SectionListCard
          title="Derniers recruteurs"
          items={analytics.derniers_recruteurs}
          emptyText="Aucun recruteur récent"
          formatDateFR={formatDateFR}
        />

        <SectionListCard
          title="Derniers candidats"
          items={analytics.derniers_candidats}
          emptyText="Aucun candidat récent"
          formatDateFR={formatDateFR}
        />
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

function StatCard({
  icon,
  label,
  value,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: number;
}) {
  return (
    <View style={styles.card}>
      <View style={styles.cardIconWrap}>
        <Ionicons name={icon} size={20} color="#0F172A" />
      </View>
      <Text style={styles.cardValue}>{value}</Text>
      <Text style={styles.cardLabel}>{label}</Text>
    </View>
  );
}

function MiniCard({
  icon,
  label,
  value,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: number;
}) {
  return (
    <View style={styles.miniCard}>
      <View style={styles.miniIconWrap}>
        <Ionicons name={icon} size={18} color="#0F172A" />
      </View>
      <Text style={styles.miniLabel}>{label}</Text>
      <Text style={styles.miniValue}>{value}</Text>
    </View>
  );
}

function ActionCard({
  icon,
  label,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity style={styles.actionCard} onPress={onPress} activeOpacity={0.85}>
      <Ionicons name={icon} size={20} color="#0F172A" />
      <Text style={styles.actionText}>{label}</Text>
    </TouchableOpacity>
  );
}

function SectionListCard({
  title,
  items,
  emptyText,
  formatDateFR,
}: {
  title: string;
  items: UserItem[];
  emptyText: string;
  formatDateFR: (date: string) => string;
}) {
  return (
    <View style={styles.sectionCard}>
      <Text style={styles.sectionTitle}>{title}</Text>

      {items.length === 0 ? (
        <Text style={styles.emptyText}>{emptyText}</Text>
      ) : (
        items.map((item) => (
          <View key={item.id} style={styles.userRow}>
            <View style={styles.userAvatar}>
              <Text style={styles.userAvatarText}>
                {item.nom?.charAt(0)?.toUpperCase() || 'U'}
              </Text>
            </View>

            <View style={styles.userTextWrap}>
              <Text style={styles.userName}>{item.nom}</Text>
              <Text style={styles.userEmail}>{item.email}</Text>
              <Text style={styles.userMeta}>
                {item.role} • {formatDateFR(item.date_creation)}
              </Text>
            </View>
          </View>
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },

  content: {
    padding: 20,
    paddingBottom: 40,
  },

  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
  },

  hero: {
    marginBottom: 22,
  },

  heroIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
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

  quickActions: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },

  actionCard: {
    flex: 1,
    backgroundColor: '#FFF',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E4E7EC',
    alignItems: 'center',
  },

  actionText: {
    marginTop: 6,
    fontWeight: '700',
    color: '#0F172A',
    fontSize: 13,
    textAlign: 'center',
  },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 6,
  },

  card: {
    width: '48%',
    backgroundColor: '#FFF',
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E4E7EC',
  },

  cardIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#F2F4F7',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },

  cardValue: {
    fontSize: 24,
    fontWeight: '800',
    color: '#0F172A',
  },

  cardLabel: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 4,
  },

  analyticsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
    marginBottom: 18,
  },

  miniCard: {
    flex: 1,
    backgroundColor: '#FFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E4E7EC',
  },

  miniIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#EEF2F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },

  miniLabel: {
    fontSize: 13,
    color: '#64748B',
    marginBottom: 4,
  },

  miniValue: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
  },

  sectionCard: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E4E7EC',
    marginBottom: 16,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 12,
  },

  emptyText: {
    color: '#64748B',
    fontSize: 14,
  },

  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },

  userAvatar: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  userAvatarText: {
    color: '#FFF',
    fontWeight: '800',
    fontSize: 14,
  },

  userTextWrap: {
    flex: 1,
  },

  userName: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 2,
  },

  userEmail: {
    fontSize: 13,
    color: '#175CD3',
    marginBottom: 2,
  },

  userMeta: {
    fontSize: 12,
    color: '#64748B',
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