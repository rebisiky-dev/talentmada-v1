import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Linking,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../src/context/AuthContext';

const API_MESSAGES = 'https://talentmada.com/api/get_messages_recruteur.php';
const API_UPDATE = 'https://talentmada.com/api/update_candidature_recruteur.php';
const BASE_FILE_URL = 'https://talentmada.com/';

type Message = {
  id: string;
  candidat: string;
  email?: string;
  telephone?: string;
  offre: string;
  body: string;
  date: string;
  statut: 'en_attente' | 'acceptee' | 'refusee';
  isCustomReply?: boolean;
  cvUrl?: string | null;
  lettreMotivation?: string | null;
};

export default function MessagesRecruteur() {
  const { user } = useAuth();

  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalVisible, setModalVisible] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const [replyText, setReplyText] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchMessages();
  }, [user]);

  const fetchMessages = async () => {
    try {
      if (!user?.id) {
        setMessages([]);
        setLoading(false);
        return;
      }

      setLoading(true);

      const response = await fetch(`${API_MESSAGES}?recruteur_id=${user.id}`);
      const text = await response.text();

      let data: any = null;
      try {
        data = JSON.parse(text);
      } catch {
        console.log('Réponse brute messages recruteur:', text);
        throw new Error('Réponse serveur invalide.');
      }

      if (!response.ok || data?.success === false) {
        throw new Error(data?.message || 'Impossible de charger les messages.');
      }

      const list = Array.isArray(data?.messages) ? data.messages : [];

      const formattedMessages: Message[] = list.map((item: any) => {
        const statut = item.statut as 'en_attente' | 'acceptee' | 'refusee';
        const titreOffre = item.titre || 'Offre';
        const candidat = item.candidat || 'Candidat';
        const recruiterReply = (item.message_recruteur || '').trim();
        const candidateMessage = (item.message_accompagnement || '').trim();

        let body = '';
        let isCustomReply = false;

        if (recruiterReply) {
          isCustomReply = true;
          body = recruiterReply;
        } else if (candidateMessage) {
          body = candidateMessage;
        } else {
          if (statut === 'en_attente') {
            body = `${candidat} a postulé à votre offre "${titreOffre}".`;
          } else if (statut === 'acceptee') {
            body = `Vous avez accepté la candidature de ${candidat} pour "${titreOffre}".`;
          } else {
            body = `Vous avez refusé la candidature de ${candidat} pour "${titreOffre}".`;
          }
        }

        return {
          id: String(item.id),
          candidat,
          email: item.email || '',
          telephone: item.telephone || '',
          offre: titreOffre,
          body,
          date: item.date_candidature,
          statut,
          isCustomReply,
          cvUrl: item.fichier_cv ? `${BASE_FILE_URL}uploads/${item.fichier_cv}` : null,
          lettreMotivation: item.lettre_motivation || null,
        };
      });

      setMessages(formattedMessages);
    } catch (error: any) {
      console.error('Erreur chargement messages recruteur:', error);
      Alert.alert('Erreur', error?.message || 'Impossible de charger les messages.');
      setMessages([]);
    } finally {
      setLoading(false);
    }
  };

  const formatDateFR = (dateString: string) => {
    if (!dateString) return '';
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

  const openCV = async (url?: string | null) => {
    if (!url) {
      Alert.alert('CV indisponible', 'Aucun CV n’a été trouvé pour ce candidat.');
      return;
    }

    const supported = await Linking.canOpenURL(url);
    if (!supported) {
      Alert.alert('Erreur', 'Impossible d’ouvrir ce fichier.');
      return;
    }

    Linking.openURL(url);
  };

  const openReplyModal = (item: Message) => {
    setSelectedMessage(item);
    setReplyText(item.isCustomReply ? item.body : '');
    setModalVisible(true);
  };

  const closeReplyModal = () => {
    setModalVisible(false);
    setSelectedMessage(null);
    setReplyText('');
  };

  const updateCandidature = async (
    candidatureId: string,
    statut: 'acceptee' | 'refusee' | 'en_attente',
    messageRecruteur: string = ''
  ) => {
    try {
      setActionLoading(true);

      const response = await fetch(API_UPDATE, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          candidature_id: candidatureId,
          recruteur_id: user?.id,
          statut,
          message_recruteur: messageRecruteur,
        }),
      });

      const text = await response.text();

      let data: any = null;
      try {
        data = JSON.parse(text);
      } catch {
        console.log('Réponse brute update:', text);
        throw new Error('Réponse serveur invalide.');
      }

      if (!response.ok || data?.success === false) {
        throw new Error(data?.message || 'Impossible de mettre à jour la candidature.');
      }

      setMessages((prev) =>
        prev.map((msg) => {
          if (msg.id !== candidatureId) return msg;

          let newBody = msg.body;
          let isCustomReply = msg.isCustomReply;

          if (messageRecruteur.trim()) {
            newBody = messageRecruteur.trim();
            isCustomReply = true;
          } else {
            if (statut === 'acceptee') {
              newBody = `Vous avez accepté la candidature de ${msg.candidat} pour "${msg.offre}".`;
            } else if (statut === 'refusee') {
              newBody = `Vous avez refusé la candidature de ${msg.candidat} pour "${msg.offre}".`;
            }
          }

          return {
            ...msg,
            statut,
            body: newBody,
            isCustomReply,
          };
        })
      );

      return true;
    } catch (error: any) {
      Alert.alert('Erreur', error?.message || 'Une erreur est survenue.');
      return false;
    } finally {
      setActionLoading(false);
    }
  };

  const handleAccept = (item: Message) => {
    Alert.alert(
      'Accepter la candidature',
      `Voulez-vous accepter la candidature de ${item.candidat} ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Accepter',
          onPress: async () => {
            await updateCandidature(item.id, 'acceptee');
          },
        },
      ]
    );
  };

  const handleRefuse = (item: Message) => {
    Alert.alert(
      'Refuser la candidature',
      `Voulez-vous refuser la candidature de ${item.candidat} ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Refuser',
          style: 'destructive',
          onPress: async () => {
            await updateCandidature(item.id, 'refusee');
          },
        },
      ]
    );
  };

  const handleSendReply = async () => {
    if (!selectedMessage) return;

    const ok = await updateCandidature(
      selectedMessage.id,
      selectedMessage.statut,
      replyText
    );

    if (ok) {
      closeReplyModal();
      Alert.alert('Succès', 'Réponse envoyée avec succès.');
    }
  };

  const renderMessage = ({ item }: { item: Message }) => (
    <TouchableOpacity activeOpacity={0.95} style={styles.messageCard}>
      <View style={styles.cardHeader}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{getInitials(item.candidat)}</Text>
        </View>

        <View style={styles.headerTextWrap}>
          <Text style={styles.from} numberOfLines={1}>
            {item.candidat}
          </Text>
          <Text style={styles.date}>{formatDateFR(item.date)}</Text>
        </View>

        <View style={styles.mailIconWrap}>
          <Ionicons name="briefcase-outline" size={18} color="#0F172A" />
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
            <Text style={styles.replyBadgeText}>Réponse envoyée</Text>
          </View>
        )}
      </View>

      <Text style={styles.subject} numberOfLines={2}>
        {item.offre}
      </Text>

      <Text style={styles.body}>{item.body}</Text>

      {!!item.lettreMotivation && (
        <View style={styles.infoBlock}>
          <Text style={styles.infoLabel}>Lettre de motivation</Text>
          <Text style={styles.infoText} numberOfLines={4}>
            {item.lettreMotivation}
          </Text>
        </View>
      )}

      <View style={styles.metaRow}>
        {!!item.email && (
          <View style={styles.metaItem}>
            <Ionicons name="mail-outline" size={14} color="#64748B" />
            <Text style={styles.metaText}>{item.email}</Text>
          </View>
        )}

        {!!item.telephone && (
          <View style={styles.metaItem}>
            <Ionicons name="call-outline" size={14} color="#64748B" />
            <Text style={styles.metaText}>{item.telephone}</Text>
          </View>
        )}
      </View>

      <View style={styles.actionsWrap}>
        <TouchableOpacity
          style={styles.cvButton}
          onPress={() => openCV(item.cvUrl)}
          activeOpacity={0.85}
        >
          <Ionicons name="document-text-outline" size={16} color="#2563EB" />
          <Text style={styles.cvButtonText}>Voir CV</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.replyAction}
          onPress={() => openReplyModal(item)}
          activeOpacity={0.85}
        >
          <Ionicons name="chatbubble-outline" size={16} color="#1D4ED8" />
          <Text style={styles.replyActionText}>Répondre</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.decisionRow}>
        <Pressable
          style={({ pressed }) => [
            styles.acceptButton,
            pressed && styles.buttonPressed,
          ]}
          onPress={() => handleAccept(item)}
        >
          <Ionicons name="checkmark-circle-outline" size={17} color="#FFFFFF" />
          <Text style={styles.acceptButtonText}>Accepter</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.refuseButton,
            pressed && styles.buttonPressed,
          ]}
          onPress={() => handleRefuse(item)}
        >
          <Ionicons name="close-circle-outline" size={17} color="#FFFFFF" />
          <Text style={styles.refuseButtonText}>Refuser</Text>
        </Pressable>
      </View>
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
            Vous n’avez reçu aucune candidature pour le moment.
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
            Consultez les candidatures, répondez et gérez vos décisions.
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

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={closeReplyModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Répondre au candidat</Text>
              <TouchableOpacity onPress={closeReplyModal} activeOpacity={0.8}>
                <Ionicons name="close-outline" size={24} color="#0F172A" />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalSubtitle}>
              {selectedMessage?.candidat} • {selectedMessage?.offre}
            </Text>

            <TextInput
              style={styles.textarea}
              placeholder="Écrivez votre réponse..."
              placeholderTextColor="#94A3B8"
              multiline
              textAlignVertical="top"
              value={replyText}
              onChangeText={setReplyText}
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={closeReplyModal}
                activeOpacity={0.85}
              >
                <Text style={styles.cancelButtonText}>Annuler</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.sendButton}
                onPress={handleSendReply}
                disabled={actionLoading}
                activeOpacity={0.85}
              >
                {actionLoading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <>
                    <Ionicons name="send-outline" size={16} color="#FFFFFF" />
                    <Text style={styles.sendButtonText}>Envoyer</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
    paddingBottom: 10,
  },
  container: {
    flex: 1,
    paddingHorizontal: 10,
  },
  hero: {
    paddingTop: 12,
    paddingBottom: 10,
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
  list: {
    flex: 1,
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
  infoBlock: {
    marginTop: 12,
    padding: 12,
    borderRadius: 14,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: '#334155',
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  infoText: {
    fontSize: 13,
    color: '#475569',
    lineHeight: 20,
  },
  metaRow: {
    marginTop: 12,
    gap: 8,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    fontSize: 13,
    color: '#64748B',
  },
  actionsWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 14,
  },
  cvButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
  },
  cvButtonText: {
    color: '#2563EB',
    fontWeight: '700',
    fontSize: 13,
  },
  replyAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
  },
  replyActionText: {
    color: '#1D4ED8',
    fontWeight: '700',
    fontSize: 13,
  },
  decisionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  acceptButton: {
    flex: 1,
    height: 46,
    borderRadius: 14,
    backgroundColor: '#16A34A',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  acceptButtonText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 14,
  },
  refuseButton: {
    flex: 1,
    height: 46,
    borderRadius: 14,
    backgroundColor: '#DC2626',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  refuseButtonText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 14,
  },
  buttonPressed: {
    opacity: 0.9,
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 18,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
  },
  modalSubtitle: {
    fontSize: 13,
    color: '#64748B',
    marginBottom: 14,
  },
  textarea: {
    minHeight: 140,
    maxHeight: 220,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 16,
    padding: 14,
    fontSize: 14,
    color: '#0F172A',
    backgroundColor: '#FFFFFF',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  cancelButton: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonText: {
    color: '#334155',
    fontWeight: '700',
    fontSize: 14,
  },
  sendButton: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  sendButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
});