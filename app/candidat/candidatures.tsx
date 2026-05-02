import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../src/context/AuthContext';

const API_MESSAGES = 'https://talentmada.com/api/get_messages_candidat.php';

type Message = {
  id: string;
  from: string;
  subject: string;
  body: string;
  date: string;
  statut: 'en_attente' | 'acceptee' | 'refusee';
  isCustomReply?: boolean;
};

export default function CandidaturesScreen() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        if (!user?.id) {
          setMessages([]);
          setLoading(false);
          return;
        }

        setLoading(true);

        const response = await fetch(`${API_MESSAGES}?user_id=${user.id}`);
        const text = await response.text();

        let data: any = null;
        try {
          data = JSON.parse(text);
        } catch {
          console.log('Réponse brute messages:', text);
          throw new Error('Réponse serveur invalide.');
        }

        if (!response.ok || data?.success === false) {
          throw new Error(data?.message || 'Impossible de charger les messages.');
        }

        const list = Array.isArray(data?.messages) ? data.messages : [];

        const formattedMessages: Message[] = list.map((item: any) => {
          const statut = item.statut as 'en_attente' | 'acceptee' | 'refusee';
          const titreOffre = item.titre || item.offre || 'Offre';
          const recruteur = item.recruteur || 'Talentmada';
          const recruiterReply = (item.message_recruteur || '').trim();

          let subject = '';
          let body = '';
          let isCustomReply = false;

          if (recruiterReply) {
            isCustomReply = true;

            if (statut === 'en_attente') {
              subject = `Suite à votre candidature - ${titreOffre}`;
            } else if (statut === 'acceptee') {
              subject = `Bonne nouvelle pour votre candidature - ${titreOffre}`;
            } else {
              subject = `Retour sur votre candidature - ${titreOffre}`;
            }

            body = recruiterReply;
          } else {
            if (statut === 'en_attente') {
              subject = `Candidature envoyée - ${titreOffre}`;
              body = `Votre candidature pour "${titreOffre}" a bien été envoyée au recruteur ${recruteur}. Elle est actuellement en attente de traitement.`;
            } else if (statut === 'acceptee') {
              subject = `Candidature retenue - ${titreOffre}`;
              body = `Bonne nouvelle ! Votre candidature pour "${titreOffre}" a été retenue par ${recruteur}. Consultez votre espace candidat pour la suite du processus.`;
            } else {
              subject = `Candidature non retenue - ${titreOffre}`;
              body = `Votre candidature pour "${titreOffre}" n’a pas été retenue par ${recruteur}. Continuez à postuler à d’autres offres correspondant à votre profil.`;
            }
          }

          return {
            id: String(item.id),
            from: recruteur,
            subject,
            body,
            date: item.date_candidature,
            statut,
            isCustomReply,
          };
        });

        setMessages(formattedMessages);
      } catch (error: any) {
        console.error('Erreur chargement messages:', error);
        Alert.alert('Erreur', error?.message || 'Impossible de charger les messages.');
        setMessages([]);
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();
  }, [user]);

  const formatDateFR = (dateString: string) => {
    const date = new Date(dateString.replace(' ', 'T'));
    return (
      date.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      }) +
      ' à ' +
      date.toLocaleTimeString('fr-FR', {
        hour: '2-digit',
        minute: '2-digit',
      })
    );
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  };

  const getStatusColor = (statut: Message['statut']) => {
    if (statut === 'acceptee') return '#16A34A';
    if (statut === 'refusee') return '#DC2626';
    return '#D97706';
  };

  const getStatusLabel = (statut: Message['statut']) => {
    if (statut === 'acceptee') return 'Acceptée';
    if (statut === 'refusee') return 'Refusée';
    return 'En attente';
  };

  const renderMessage = ({ item }: { item: Message }) => (
    <TouchableOpacity activeOpacity={0.9} style={styles.messageCard}>
      <View style={styles.cardHeader}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{getInitials(item.from)}</Text>
        </View>

        <View style={styles.headerTextWrap}>
          <Text style={styles.from} numberOfLines={1}>
            {item.from}
          </Text>
          <Text style={styles.date}>{formatDateFR(item.date)}</Text>
        </View>

        <View style={styles.mailIconWrap}>
          <Ionicons name="mail-outline" size={18} color="#0F172A" />
        </View>
      </View>

      <View style={styles.topBadges}>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(item.statut) + '20' },
          ]}
        >
          <Text style={[styles.statusText, { color: getStatusColor(item.statut) }]}>
            {getStatusLabel(item.statut)}
          </Text>
        </View>

        {item.isCustomReply && (
          <View style={styles.replyBadge}>
            <Text style={styles.replyBadgeText}>Réponse du recruteur</Text>
          </View>
        )}
      </View>

      <Text style={styles.subject} numberOfLines={2}>
        {item.subject}
      </Text>

      <Text style={styles.body}>
        {item.body}
      </Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.stateContainer}>
          <ActivityIndicator size="large" color="#111827" />
          <Text style={styles.stateText}>Chargement des messages...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (messages.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.stateContainer}>
          <View style={styles.emptyIconWrap}>
            <Ionicons name="mail-open-outline" size={28} color="#64748B" />
          </View>
          <Text style={styles.emptyTitle}>Aucun message</Text>
          <Text style={styles.emptySubtitle}>
            Vous n’avez reçu aucun message pour le moment.
          </Text>
        </View>
      </SafeAreaView>
    );
  }
return (
  <SafeAreaView edges={['top']} style={styles.safeArea}>
    <View style={styles.container}>
      <View style={styles.hero}>
        <View style={styles.heroIcon}>
          <Ionicons
            name="chatbubble-ellipses-outline"
            size={22}
            color="#0F172A"
          />
        </View>

        <Text style={styles.title}>Messages</Text>
        <Text style={styles.subtitle}>
          Consultez les messages liés à vos candidatures.
        </Text>
      </View>

      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderMessage}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        style={styles.list}
      />
    </View>
  </SafeAreaView>
);
}

const styles = StyleSheet.create({
   safeArea: {
    flex: 1,
    backgroundColor: '#fff',
    paddingBottom:20,
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },
  hero: {
    paddingTop: 12,
    paddingBottom: 16,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 24,
  },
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
    letterSpacing: -0.4,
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
  messageCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOpacity: 0.04,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 16,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 14,
  },
  headerTextWrap: {
    flex: 1,
  },
  from: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 4,
  },
  date: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
  mailIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },
  topBadges: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
    marginBottom: 10,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '800',
  },
  replyBadge: {
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  replyBadgeText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#1D4ED8',
  },
  subject: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
    lineHeight: 22,
  },
  body: {
    fontSize: 14,
    color: '#475569',
    lineHeight: 21,
  },
  stateContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  stateText: {
    marginTop: 12,
    fontSize: 14,
    color: '#64748B',
    fontWeight: '500',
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