// app/index.tsx
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  ImageBackground,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { useAuth } from '../../src/context/AuthContext';

const API_URL = 'https://talentmada.com/api/jobs/search.php';
const APPLY_API = 'https://talentmada.com/api/candidatures/postuler.php';

export default function HomeScreen() {
  const router = useRouter();
  const { isLoggedIn, user, login, logout } = useAuth();

  const [contractType, setContractType] = useState('');
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [applyingId, setApplyingId] = useState<number | null>(null);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  const categories = ['Informatique', 'Marketing', 'Comptabilité', 'Vente', 'Logistique'];

  useEffect(() => {
    const loadUser = async () => {
      try {
        const storedUser = await AsyncStorage.getItem('@user');
        if (storedUser) login(JSON.parse(storedUser));
      } catch (err) {
        console.log('Erreur lecture AsyncStorage:', err);
      }
    };
    loadUser();
  }, []);

  useEffect(() => {
    const delay = setTimeout(() => fetchJobs(search, location, contractType), 300);
    return () => clearTimeout(delay);
  }, [search, location, contractType]);

  const fetchJobs = async (query: string, loc: string, contrat: string = '') => {
    setLoading(true);
    try {
      const params = new URLSearchParams();

      if (query) params.append('q', query);
      if (loc) params.append('lieu', loc);
      if (contrat) params.append('type_contrat', contrat);

      const res = await axios.get(`${API_URL}?${params.toString()}`);
      setJobs(Array.isArray(res.data.data) ? res.data.data : []);
    } catch (err) {
      console.log('Erreur API:', err);
      setJobs([]);
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async (jobId: number) => {
    if (!isLoggedIn) {
      Alert.alert('Connexion requise', 'Vous devez être connecté pour postuler');
      router.push('/(auth)/login');
      return;
    }

    if (user?.role !== 'candidat') {
      Alert.alert('Erreur', 'Seuls les candidats peuvent postuler');
      return;
    }

    try {
      setApplyingId(jobId);
      setMessage('');

      const res = await axios.post(APPLY_API, {
        id_candidat: user.id,
        id_offre: jobId,
      });

      setMessage(
        res.data.success
          ? '✅ Candidature envoyée avec succès'
          : res.data.message || '❌ Vous avez déjà postulé'
      );
    } catch (err) {
      console.log('Erreur candidature:', err);
      setMessage('❌ Erreur réseau');
    } finally {
      setApplyingId(null);
    }
  };

  const toggleFavorite = (id: number) => {
    console.log('Favori togglé pour le job', id);
  };

  const formatDateFR = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  };

  const renderJob = ({ item }: any) => {
    const imageUrl = `https://source.unsplash.com/400x200/?office,${item.titre}`;

    return (
      <View style={styles.jobCard}>
        <TouchableOpacity
          style={styles.favoriteIcon}
          onPress={() => toggleFavorite(item.id)}
        >
          <Ionicons
            name={item.isFavorite ? 'heart' : 'heart-outline'}
            size={28}
            color="#000"
          />
        </TouchableOpacity>

        <ImageBackground
          source={{ uri: imageUrl }}
          style={styles.jobImageBackground}
          imageStyle={{ borderRadius: 15, opacity: 0.2 }}
        >
          <Text style={styles.jobTitle}>{item.titre}</Text>
        </ImageBackground>

        <View style={styles.jobInfoRow}>
          <Ionicons
            name="business-outline"
            size={18}
            color="#000"
            style={styles.infoIcon}
          />
          <Text style={styles.jobCompany}>{item.entreprise}</Text>
        </View>

        <View style={styles.jobInfoRow}>
          <Ionicons
            name="location-outline"
            size={18}
            color="#000"
            style={styles.infoIcon}
          />
          <Text style={styles.jobLocation}>{item.lieu}</Text>
        </View>

        <View style={styles.jobInfoRow}>
          <Ionicons
            name="document-text-outline"
            size={18}
            color="#000"
            style={styles.infoIcon}
          />
          <Text style={styles.jobContract}>
            {item.type_contrat || 'Non précisé'}
          </Text>
        </View>

        <Text numberOfLines={3} style={styles.jobDescription}>
          {item.description}
        </Text>

        <View style={styles.jobFooter}>
          <View style={styles.jobInfoRowRight}>
            <Ionicons
              name="calendar-outline"
              size={18}
              color="#000"
              style={styles.infoIcon}
            />
            <Text style={styles.jobDate}>
              {formatDateFR(item.date_publication)}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.applyButton, applyingId === item.id && { opacity: 0.6 }]}
          onPress={() => handleApply(item.id)}
          disabled={applyingId === item.id}
        >
          <Text style={styles.applyButtonText}>
            {applyingId === item.id ? 'Envoi...' : 'Postuler'}
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
     
        <Text style={styles.headerTitle}>Talent Mada</Text>

        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          {isLoggedIn && (
            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => {
                switch (user?.role) {
                  case 'admin':
                    router.push('/admin/dashboard');
                    break;
                  case 'recruteur':
                    router.push('/recruteur/dashboard');
                    break;
                  default:
                    router.push('/candidat/dashboard');
                }
              }}
            >
              <Ionicons
                name="speedometer-outline"
                size={28}
                color="#0A2A52"
              />
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => {
              if (isLoggedIn) {
                logout();
                AsyncStorage.removeItem('@user');
              } else {
                router.push('/(auth)/login');
              }
            }}
          >
            <Ionicons
              name={isLoggedIn ? 'log-out-outline' : 'log-in-outline'}
              size={28}
              color="#0A2A52"
            />
          </TouchableOpacity>
        </View>
      </View>

      {!isLoggedIn && (
        <View style={styles.choiceSection}>
          <TouchableOpacity
            style={[styles.choiceCard, styles.candidateCard]}
            onPress={() => router.push('/(auth)/login')}
          >
            <MaterialIcons
              name="person-outline"
              size={50}
              color="#fff"
              style={styles.choiceIcon}
            />
            <Text style={styles.choiceTitle}>Candidat</Text>
            <Text style={styles.choiceText}>
              Accédez aux offres et postulez facilement.
            </Text>
            <Text style={styles.choiceButton}>Se connecter</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.choiceCard, styles.recruiterCard]}
            onPress={() => router.push('/(auth)/register-recruteur')}
          >
            <MaterialIcons
              name="apartment"
              size={50}
              color="#fff"
              style={styles.choiceIcon}
            />
            <Text style={styles.choiceTitle}>Recruteur</Text>
            <Text style={styles.choiceText}>
              Publiez vos offres et recrutez vos talents.
            </Text>
            <Text style={styles.choiceButton}>Créer un compte</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.searchContainer}>
        <View style={styles.searchHeaderRow}>
          <View style={[styles.inputWrapper, styles.mainSearchWrapper]}>
            <TextInput
              style={styles.searchInputWithIcon}
              placeholder="Rechercher par métier..."
              value={search}
              onChangeText={setSearch}
              placeholderTextColor="#777"
            />
            <Ionicons
              name="search-outline"
              size={20}
              color="#555"
              style={styles.iconInside}
            />
          </View>

          <TouchableOpacity
            style={styles.filterToggleButton}
            activeOpacity={0.85}
            onPress={() => setShowAdvancedFilters((prev) => !prev)}
          >
            <Ionicons
              name={
                showAdvancedFilters
                  ? 'chevron-up-outline'
                  : 'chevron-down-outline'
              }
              size={22}
              color="#0A2A52"
            />
          </TouchableOpacity>
        </View>

        {showAdvancedFilters && (
          <View style={styles.advancedFilters}>
            <View style={styles.inputWrapper}>
              <TextInput
                style={styles.searchInputWithIcon}
                placeholder="Localisation (ex: Antananarivo)"
                value={location}
                onChangeText={setLocation}
                placeholderTextColor="#777"
              />
              <Ionicons
                name="location-outline"
                size={20}
                color="#555"
                style={styles.iconInside}
              />
            </View>

            <View style={styles.inputWrapper}>
              <TextInput
                style={styles.searchInputWithIcon}
                placeholder="Type de contrat (CDI, CDD, Alternance...)"
                value={contractType}
                onChangeText={setContractType}
                placeholderTextColor="#777"
              />
              <Ionicons
                name="document-text-outline"
                size={20}
                color="#555"
                style={styles.iconInside}
              />
            </View>
          </View>
        )}
      </View>

      {!search && (
        <View style={styles.categoriesContainer}>
          <Text style={styles.sectionTitle}>Catégories populaires</Text>
          <FlatList
            data={categories}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item, i) => i.toString()}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.categoryButton}
                onPress={() => setSearch(item)}
              >
                <Text style={styles.categoryText}>{item}</Text>
              </TouchableOpacity>
            )}
          />
        </View>
      )}

      {loading && (
        <ActivityIndicator
          size="large"
          color="#5A2D0C"
          style={{ marginVertical: 20 }}
        />
      )}

      {message !== '' && <Text style={styles.message}>{message}</Text>}

      <Text style={styles.sectionTitle}>
        {search ? 'Résultats' : 'Jobs récents'}
      </Text>

      <FlatList
        data={jobs}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderJob}
        ListEmptyComponent={
          !loading && <Text style={styles.emptyText}>Aucun job trouvé</Text>
        }
        scrollEnabled={false}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 15,
    paddingTop: 20,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  logo: {
    width: 40,
    height: 40,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#0A2A52',
  },
  iconButton: {
    marginLeft: 15,
  },
  profileText: {
    color: '#0A2A52',
    fontWeight: '600',
    marginLeft: 10,
  },

  choiceSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  choiceCard: {
    flex: 1,
    marginHorizontal: 5,
    borderRadius: 15,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
  },
  candidateCard: {
    backgroundColor: '#5A2D0C',
  },
  recruiterCard: {
    backgroundColor: '#0A2A52',
  },
  choiceIcon: {
    marginBottom: 12,
  },
  choiceTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  choiceText: {
    fontSize: 13,
    color: '#fff',
    textAlign: 'center',
    marginBottom: 10,
  },
  choiceButton: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    overflow: 'hidden',
  },

  searchContainer: {
    marginBottom: 18,
    width: '100%',
  },
  searchHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  mainSearchWrapper: {
    flex: 1,
    marginBottom: 0,
  },
  filterToggleButton: {
    width: 50,
    height: 50,
    borderRadius: 16,
    backgroundColor: '#F4F6F8',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  advancedFilters: {
    marginTop: 12,
  },
  inputWrapper: {
    position: 'relative',
    marginBottom: 10,
    width: '100%',
  },
  searchInputWithIcon: {
    backgroundColor: '#fff',
    borderRadius: 18,
    paddingLeft: 42,
    paddingRight: 16,
    paddingVertical: 14,
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    color: '#111827',
  },
  iconInside: {
    position: 'absolute',
    left: 14,
    top: 14,
  },

  categoriesContainer: {
    marginBottom: 15,
  },
  categoryButton: {
    backgroundColor: '#0A2A52',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 10,
  },
  categoryText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0A2A52',
    marginBottom: 10,
  },

  jobCard: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    position: 'relative',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
    borderWidth: 0.5,
    borderColor: '#ddd',
  },
  jobContract: {
    fontSize: 13,
    color: '#000',
    marginBottom: 5,
  },
  favoriteIcon: {
    position: 'absolute',
    top: 15,
    right: 15,
    zIndex: 10,
    padding: 6,
  },
  jobImageBackground: {
    width: '100%',
    padding: 10,
    borderRadius: 15,
    marginBottom: 10,
  },
  jobTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0A2A52',
    marginBottom: 5,
  },
  jobInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  infoIcon: {
    marginRight: 6,
  },
  jobCompany: {
    fontSize: 14,
    color: '#000',
    marginBottom: 3,
  },
  jobLocation: {
    fontSize: 13,
    color: '#000',
    marginBottom: 8,
  },
  jobDescription: {
    fontSize: 13,
    color: '#000',
    marginBottom: 5,
  },
  jobSalary: {
    fontSize: 13,
    color: '#000',
    fontWeight: '600',
  },
  jobFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  jobInfoRowRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  jobDate: {
    fontSize: 14,
    color: '#000',
    marginLeft: 4,
  },
  applyButton: {
    backgroundColor: '#0A2A52',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginTop: 10,
  },
  applyButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },

  message: {
    textAlign: 'center',
    marginVertical: 8,
    color: '#E53935',
    fontWeight: '600',
  },
  emptyText: {
    textAlign: 'center',
    marginVertical: 20,
    color: '#777',
    fontSize: 14,
  },
});