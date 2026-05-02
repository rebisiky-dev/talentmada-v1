import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Picker } from '@react-native-picker/picker';
import axios from 'axios';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  ImageBackground,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../src/context/AuthContext';

const API_URL = 'https://talentmada.com/api/jobs/search.php';
const api_abonnement  = "https://talentmada.com/api/check_abonnement.php";

export default function HomeScreen() {
  const router = useRouter();
  const { isLoggedIn, user, login, logout } = useAuth();

  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [applyingId, setApplyingId] = useState<number | null>(null);

  const [abo, setAbo] = useState<any>(null);
  const [loadingAbo, setLoadingAbo] = useState(true);

  const categories = ['Informatique', 'Marketing', 'Comptabilité', 'Vente', 'Logistique'];
  const isSubscribed = abo?.is_active === true;
    
  const [contractType, setContractType] = useState('');
  const [otherContract, setOtherContract] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  const CONTRACT_OPTIONS = [
  'CDI',
  'CDD',
  'Alternance',
  'Stage',
  'Freelance',
  'Aupair',
  'Intérim',
  'Temps partiel',
  'Temps plein',
  'Autre'
];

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
  // 🔹 Charger abonnement (APRES user)
useEffect(() => {
  if (!user?.id) return;

  const loadAbo = async () => {
    try {
      setLoadingAbo(true);

      const res = await fetch(`${api_abonnement}?user_id=${user.id}`);
      const json = await res.json();

      console.log("ABO =>", json);

      if (json.success) {
        setAbo(json.data);
      } else {
        setAbo(null);
      }

    } catch (e) {
      console.log("Erreur abo:", e);
    } finally {
      setLoadingAbo(false);
    }
  };

  loadAbo();

}, [user]);
  // 🔹 fin Charger abonnement (APRES user)


  useEffect(() => {
    if (!search.trim()) {
      setShowAdvancedFilters(false);
      setLocation('');
      setContractType('');
    }
  }, [search]);

// Chargement des offres d'emploi
const fetchJobs = useCallback(
  async (query: string, loc: string, contrat: string = '') => {
    setLoading(true);

    try {
      const params = new URLSearchParams();

      if (query) params.append('q', query);
      if (loc) params.append('lieu', loc);

      const finalContract =
        contractType === 'Autre' ? otherContract : contractType;

      if (finalContract) params.append('type_contrat', finalContract);

      if (user?.id) params.append('user_id', String(user.id));

      const res = await axios.get(`${API_URL}?${params.toString()}`);

      const fetchedJobs = Array.isArray(res.data.data)
        ? res.data.data
        : [];

      const stored = await AsyncStorage.getItem(FAVORITES_KEY);
      const favorites = stored ? JSON.parse(stored) : [];

      const jobsWithFavorites = fetchedJobs.map((job: any) => ({
        ...job,
        isFavorite: favorites.some(
          (fav: any) => Number(fav.id) === Number(job.id)
        ),
      }));

      setJobs(jobsWithFavorites);
    } catch (err) {
      console.log('Erreur API:', err);
      setJobs([]);
    } finally {
      setLoading(false);
    }
  },
  [contractType, otherContract, user?.id]
);


// fin chargement des offres d'emploi
useEffect(() => {
  const delay = setTimeout(() => {
    fetchJobs(search, location, contractType);
  }, 300);

  return () => clearTimeout(delay);
}, [search, location, contractType, fetchJobs]);

// debut traitement bouton "postuler" à une offre
  const handleApply = async (jobId: number,jobTitre: string) => {
    if (!isLoggedIn) {
      Alert.alert('Connexion requise', 'Vous devez être connecté pour postuler');
      router.push('/(auth)/login');
      return;
    }

    if (user?.role !== 'candidat') {
      Alert.alert('Erreur', 'Seuls les candidats peuvent postuler');
      return;
    }

    router.push({
      pathname: '/candidat/postuler',
      params: { jobId: String(jobId),jobTitre: String(jobTitre) },
    });
  };
// fin traitement bouton "postuler"
  const FAVORITES_KEY = user?.id ? `@favorites_${user.id}` : '@favorites_guest';

  const loadFavorites = async () => {
    try {
      const stored = await AsyncStorage.getItem(FAVORITES_KEY);
      const favorites = stored ? JSON.parse(stored) : [];

      setJobs((prev) =>
        prev.map((job) => ({
          ...job,
          isFavorite: favorites.some((fav: any) => Number(fav.id) === Number(job.id)),
        }))
      );
    } catch (error) {
      console.log('Erreur chargement favoris:', error);
    }
  };

  const toggleFavorite = async (job: any) => {
    if (!user?.id) {
      Alert.alert('Connexion requise', 'Connectez-vous pour enregistrer vos favoris.');
      router.push('/(auth)/login');
      return;
    }

    try {
      const stored = await AsyncStorage.getItem(FAVORITES_KEY);
      let favorites = stored ? JSON.parse(stored) : [];

      const exists = favorites.some((fav: any) => Number(fav.id) === Number(job.id));

      let updatedFavorites;
      if (exists) {
        updatedFavorites = favorites.filter((fav: any) => Number(fav.id) !== Number(job.id));
      } else {
        updatedFavorites = [...favorites, { ...job, isFavorite: true }];
      }

      await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(updatedFavorites));

      setJobs((prev) =>
        prev.map((item) =>
          Number(item.id) === Number(job.id)
            ? { ...item, isFavorite: !exists }
            : item
        )
      );
    } catch (error) {
      console.log('Erreur sauvegarde favoris:', error);
    }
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
    const imageUrl = `https://source.unsplash.com/600x300/?office,work,${encodeURIComponent(
      item.titre || 'job'
    )}`;
    let is_madagascar = item.pays === 'Madagascar'? true : false;
    return (
      <View style={styles.jobCard}>
            {isSubscribed &&  !is_madagascar && (
            <View style={{
            position: 'absolute',
            top: 18,
            left: 18,
            backgroundColor: '#16A34A',
            paddingHorizontal: 10,
            paddingVertical: 4,
            borderRadius: 20,
            zIndex: 10
            }}>
            <Text style={{ color: '#fff', fontSize: 11 }}>
            Offre International
            </Text>
            </View>
            )}
        <TouchableOpacity style={styles.favoriteIcon} onPress={() => toggleFavorite(item)}>
          <Ionicons
            name={item.isFavorite ? 'heart' : 'heart-outline'}
            size={22}
            color={item.isFavorite ? '#DC2626' : '#0F172A'}
          />
        </TouchableOpacity>

        <ImageBackground 
          source={{ uri: imageUrl }}
          style={styles.jobImageBackground}
          imageStyle={styles.jobImage}
        >
          <View style={styles.imageOverlay}>
            <View style={styles.titleBadge}>
              <Text style={styles.jobTitle} numberOfLines={2}>
                {item.titre}
              </Text>
            </View>
          </View>
        </ImageBackground>

        <View style={styles.companyRow}>
          <View style={styles.companyIcon}>
            <Ionicons name="business-outline" size={16} color="#0F172A" />
          </View>
          <Text style={styles.jobCompany} numberOfLines={1}>
            {item.entreprise}
          </Text>
        </View>

        <View style={styles.metaWrap}>
          <View style={styles.metaPill}>
            <Ionicons name="location-outline" size={14} color="#334155" />
            <Text style={styles.metaText}>{item.lieu || 'Non précisé'}</Text>
          </View>

          <View style={styles.metaPill}>
            <Ionicons name="document-text-outline" size={14} color="#334155" />
            <Text style={styles.metaText}>{item.type_contrat || 'Non précisé'}</Text>
          </View>
        </View>

        <Text numberOfLines={3} style={styles.jobDescription}>
          {item.description}
        </Text>

        <View style={styles.jobFooter}>
          <View style={styles.dateRow}>
            <Ionicons name="calendar-outline" size={15} color="#64748B" />
            <Text style={styles.jobDate}>{formatDateFR(item.date_publication)}</Text>
          </View>

          <TouchableOpacity
            style={[styles.applyButton, applyingId === item.id && styles.applyButtonDisabled]}
            onPress={() => handleApply(item.id,item.titre)}
            disabled={applyingId === item.id}
            activeOpacity={0.9}
          >
            {applyingId === item.id ? (
              <ActivityIndicator color="#FFF" size="small" />
            ) : (
              <>
                <Ionicons name="send-outline" size={16} color="#FFF" />
                <Text style={styles.applyButtonText}>Postuler</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>
      
    );
  };

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <KeyboardAwareScrollView
        style={styles.flex}
        contentContainerStyle={styles.scrollContent}
        enableOnAndroid
        extraScrollHeight={20}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <View style={styles.header}>
            <View style={styles.brandWrap}>
              <Image
                source={require('../../assets/logo.png')}
                style={styles.logo}
                resizeMode="contain"
              />
              <View>
                <Text style={styles.headerTitle}>Talent Mada</Text>
                <Text style={styles.headerSubtitle}>Trouvez votre prochaine opportunité</Text>
              </View>
            </View>

            <View style={styles.headerActions}>
              {isLoggedIn && (
                <TouchableOpacity
                  style={styles.headerIconButton}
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
                  <Ionicons name="grid-outline" size={22} color="#0F172A" />
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={styles.headerIconButton}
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
                  size={22}
                  color="#0F172A"
                />
              </TouchableOpacity>
            </View>
          </View>

          {!isLoggedIn && (
            <View style={styles.choiceSection}>
              <TouchableOpacity
                style={[styles.choiceCard, styles.candidateCard]}
                onPress={() => router.push('/(auth)/login')}
                activeOpacity={0.9}
              >
                <View style={styles.choiceIconWrap}>
                  <MaterialIcons name="person-outline" size={30} color="#FFF" />
                </View>
                <Text style={styles.choiceTitle}>Candidat</Text>
                <Text style={styles.choiceText}>
                  Accédez aux offres et postulez facilement.
                </Text>
                <Text style={styles.choiceButton}>Se connecter</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.choiceCard, styles.recruiterCard]}
                onPress={() => router.push('/(auth)/register-recruteur')}
                activeOpacity={0.9}
              >
                <View style={styles.choiceIconWrap}>
                  <MaterialIcons name="apartment" size={30} color="#FFF" />
                </View>
                <Text style={styles.choiceTitle}>Recruteur</Text>
                <Text style={styles.choiceText}>
                  Publiez vos offres et recrutez vos talents.
                </Text>
                <Text style={styles.choiceButton}>Créer un compte</Text>
              </TouchableOpacity>
            </View>
          )}

            {!loadingAbo && !isSubscribed && (
              <View style={{
                backgroundColor: "#FEF3C7",
                padding: 12,
                borderRadius: 12,
                marginBottom: 12
              }}>
                <Text style={{ color: "#92400E", fontWeight: "600" }}>
                  ⚠️ Accès limité : offres Madagascar uniquement
                </Text>

                <TouchableOpacity
                  onPress={() => router.push("/candidat/abonnement")}
                  style={{
                    marginTop: 8,
                    backgroundColor: "#F59E0B",
                    padding: 10,
                    borderRadius: 10,
                    alignItems: "center"
                  }}
                >
                  <Text style={{ color: "#fff", fontWeight: "700" }}>
                    Passer Premium 🌍
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          <View style={styles.searchCard}>
            <Text style={styles.searchTitle}>Rechercher une offre</Text>
            <Text style={styles.searchSubtitle}>
              Commencez par saisir un métier, puis affinez votre recherche.
            </Text>
            
            <View style={styles.inputWrapper}>
              <Ionicons name="search-outline" size={18} color="#64748B" style={styles.inputIcon} />
              <TextInput
                style={styles.searchInput}
                placeholder="Rechercher un emploi..."
                placeholderTextColor="#94A3B8"
                value={search}
                onChangeText={setSearch}
              />
            </View>

            {!showAdvancedFilters && (
              <TouchableOpacity
                style={styles.continueButton}
                onPress={() => {
                  if (!search.trim()) {
                    Alert.alert('Champ requis', 'Veuillez saisir un métier.');
                    return;
                  }
                  setShowAdvancedFilters(true);
                }}
                activeOpacity={0.9}
              >
                <Text style={styles.continueButtonText}>Continuer</Text>
              </TouchableOpacity>
            )}

            {showAdvancedFilters && (
              <>
                <View style={styles.inputWrapper}>
                  <Ionicons name="location-outline" size={18} color="#64748B" style={styles.inputIcon} />
                  <TextInput
                    style={styles.searchInput}
                    placeholder="Localisation (ex: Antananarivo)"
                    placeholderTextColor="#94A3B8"
                    value={location}
                    onChangeText={setLocation}
                  />
                </View>

             <View style={styles.inputWrapper}>
  <Ionicons
    name="document-text-outline"
    size={18}
    color="#64748B"
    style={styles.inputIcon}
  />

  <View style={styles.pickerContainer}>
    <Picker
      selectedValue={contractType}
      onValueChange={(value) => {
        setContractType(value);
        if (value !== 'Autre') setOtherContract('');
      }}
      style={styles.picker}
      dropdownIconColor="#64748B"
    >
      <Picker.Item label="Type de contrat" value="" color="#94A3B8" />
      {CONTRACT_OPTIONS.map((type, index) => (
        <Picker.Item key={index} label={type} value={type} />
      ))}
    </Picker>
  </View>
</View>

                {/* 🔥 Si AUTRE → champ texte */}
                {contractType === 'Autre' && (
                  <View style={styles.inputWrapper}>
                    <Ionicons name="create-outline" size={18} color="#64748B" />
                    <TextInput
                      style={styles.searchInput}
                      placeholder="Précisez le type de contrat"
                      value={otherContract}
                      onChangeText={setOtherContract}
                    />
                  </View>
                )}

                <TouchableOpacity
                  style={styles.searchButton}
                  onPress={() => fetchJobs(search, location, contractType)}
                  activeOpacity={0.9}
                >
                  <Ionicons name="search" size={18} color="#FFF" />
                  <Text style={styles.searchButtonText}>Rechercher</Text>
                </TouchableOpacity>
              </>
            )}
          </View>

          {!search && (
            <View style={styles.categoriesSection}>
              <Text style={styles.sectionTitle}>Catégories populaires</Text>
              <FlatList
                data={categories}
                horizontal
                showsHorizontalScrollIndicator={false}
                keyExtractor={(item, i) => i.toString()}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={styles.categoryButton}
                    onPress={() => {
                      setSearch(item);
                      setShowAdvancedFilters(true);
                    }}
                    activeOpacity={0.9}
                  >
                    <Text style={styles.categoryText}>{item}</Text>
                  </TouchableOpacity>
                )}
              />
            </View>
          )}

          {loading && <ActivityIndicator size="large" color="#111827" style={styles.loader} />}

          {message !== '' && (
            <View style={styles.messageBox}>
              <Text style={styles.message}>{message}</Text>
            </View>
          )}

          <Text style={styles.sectionTitle}>{search ? 'Résultats' : 'Offres récentes'}</Text>

          <FlatList
            data={jobs}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderJob}
            ListEmptyComponent={
              !loading ? <Text style={styles.emptyText}>Aucune offre trouvée</Text> : null
            }
            scrollEnabled={false}
          />
        </View>
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  pickerContainer: {
  flex: 1,
  height: 54,
  justifyContent: 'center',
},

picker: {
  height: 54,
  fontSize: 15,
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
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  brandWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  logo: {
    width: 46,
    height: 46,
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.4,
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 12,
  },
  headerIconButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },

  choiceSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  choiceCard: {
    flex: 1,
    borderRadius: 22,
    padding: 16,
    marginHorizontal: 4,
    minHeight: 190,
  },
  candidateCard: {
    backgroundColor: '#0F172A',
  },
  recruiterCard: {
    backgroundColor: '#1E293B',
  },
  choiceIconWrap: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  choiceTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 6,
  },
  choiceText: {
    fontSize: 13,
    lineHeight: 19,
    color: '#E2E8F0',
    marginBottom: 16,
  },
  choiceButton: {
    alignSelf: 'flex-start',
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
    backgroundColor: 'rgba(255,255,255,0.14)',
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 14,
  },

  searchCard: {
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
  searchTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 4,
  },
  searchSubtitle: {
    fontSize: 13,
    lineHeight: 20,
    color: '#64748B',
    marginBottom: 16,
  },
  inputWrapper: {
    minHeight: 54,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    marginBottom: 12,
  },
  inputIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    color: '#0F172A',
    fontSize: 15,
    paddingVertical: 14,
  },
  continueButton: {
    height: 50,
    borderRadius: 14,
    backgroundColor: '#111827',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  continueButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  searchButton: {
    height: 52,
    borderRadius: 16,
    backgroundColor: '#16A34A',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  searchButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },

  categoriesSection: {
    marginBottom: 18,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 12,
    letterSpacing: -0.3,
  },
  categoryButton: {
    backgroundColor: '#111827',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 18,
    marginRight: 10,
  },
  categoryText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },

  loader: {
    marginVertical: 20,
  },
  messageBox: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    padding: 12,
    marginBottom: 16,
  },
  message: {
    textAlign: 'center',
    color: '#0F172A',
    fontWeight: '600',
    fontSize: 14,
  },

  jobCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 16,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOpacity: 0.04,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
    position: 'relative',
  },
  favoriteIcon: {
    position: 'absolute',
    top: 18,
    right: 18,
    zIndex: 10,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: 999,
    padding: 7,
  },
  jobImageBackground: {
    height: 140,
    marginBottom: 14,
  },
  jobImage: {
    borderRadius: 18,
    opacity: 0.32,
  },
  imageOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: 14,
  },
  titleBadge: {
    backgroundColor: 'rgba(255,255,255,0.88)',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    maxWidth: '88%',
  },
  jobTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
    lineHeight: 22,
  },

  companyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  companyIcon: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  jobCompany: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },

  metaWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
    marginBottom: 8,
  },
  metaText: {
    fontSize: 12,
    color: '#334155',
    fontWeight: '600',
    marginLeft: 6,
  },

  jobDescription: {
    fontSize: 13,
    lineHeight: 20,
    color: '#475569',
    marginBottom: 14,
  },
  jobFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  jobDate: {
    fontSize: 12,
    color: '#64748B',
    marginLeft: 6,
    fontWeight: '500',
  },

  applyButton: {
    minHeight: 46,
    backgroundColor: '#111827',
    borderRadius: 14,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  applyButtonDisabled: {
    opacity: 0.7,
  },
  applyButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },

  emptyText: {
    textAlign: 'center',
    marginVertical: 24,
    color: '#64748B',
    fontSize: 14,
  },
});