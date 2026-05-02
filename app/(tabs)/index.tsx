import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../src/context/AuthContext';
export default function ChoixProfilScreen() {
  const router = useRouter();
  /*auto-login pour le compte*/
  const [loading, setLoading] = useState(true);
  const { login} = useAuth();

  const checkLogin = async ()=>{
    try{
      const data = await AsyncStorage.getItem("@user");
      if(data){login(JSON.parse(data));}
    }catch(e){
      console.log(e)
    }finally{
      setLoading(false);
    }
  }
  useEffect(()=>{
    checkLogin();
  },[]);
  if(loading){
    return(
    <View style={{ flex:1,justifyContent:"center" }}>
        <ActivityIndicator size="large"/>
    </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>

        {/* HERO */}
        <View style={styles.hero}>
          <Image
            source={require('../../assets/logo.png')}
            style={styles.logo}
            resizeMode="contain"
          />

          <Text style={styles.title}>Talent Mada</Text>
          <Text style={styles.subtitle}>
            Choisissez votre espace pour continuer
          </Text>
        </View>

        {/* CARDS */}
        <View style={styles.cards}>

          {/* CANDIDAT */}
          <View style={styles.card}>
            <View style={styles.row}>
              <View style={styles.iconBox}>
                <MaterialIcons name="person-outline" size={26} color="#0F172A" />
              </View>

              <View style={styles.tag}>
                <Text style={styles.tagText}>Candidat</Text>
              </View>
            </View>

            <Text style={styles.cardTitle}>Espace candidat</Text>
            <Text style={styles.cardText}>
              Trouvez des offres et suivez vos candidatures facilement.
            </Text>

            <TouchableOpacity
              style={styles.buttonPrimary}
              onPress={() => router.push('/(auth)/login')}
            >
              <Ionicons name="log-in-outline" size={18} color="#fff" />
              <Text style={styles.buttonText}>Se connecter</Text>
            </TouchableOpacity>

            <Text style={styles.footerText}>
              Nouveau ?{' '}
              <Text
                style={styles.link}
                onPress={() => router.push('/(auth)/register')}
              >
                Créer un compte
              </Text>
            </Text>
          </View>

          {/* RECRUTEUR */}
          <View style={styles.card}>
            <View style={styles.row}>
              <View style={styles.iconBox}>
                <MaterialIcons name="apartment" size={26} color="#0F172A" />
              </View>

              <View style={styles.tag}>
                <Text style={styles.tagText}>Recruteur</Text>
              </View>
            </View>

            <Text style={styles.cardTitle}>Espace recruteur</Text>
            <Text style={styles.cardText}>
              Publiez vos offres et trouvez les meilleurs talents.
            </Text>

            <TouchableOpacity
              style={styles.buttonPrimary}
              onPress={() => router.push('/(auth)/register-recruteur')}
            >
              <Ionicons name="person-add-outline" size={18} color="#fff" />
              <Text style={styles.buttonText}>Créer un compte</Text>
            </TouchableOpacity>

            <Text style={styles.footerText}>
              Déjà inscrit ?{' '}
              <Text
                style={styles.link}
                onPress={() => router.push('/(auth)/login')}
              >
                Se connecter
              </Text>
            </Text>
          </View>

        </View>
      </ScrollView>
    </SafeAreaView>
  );


}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },

  container: {
    padding: 20,
    paddingBottom: Platform.OS === 'ios' ? 40 : 60,
  },

  hero: {
    alignItems: 'center',
    marginBottom: 25,
  },

  logo: {
    width: 70,
    height: 70,
    marginBottom: 10,
  },

  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#0F172A',
  },

  subtitle: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 6,
    textAlign: 'center',
  },

  cards: {
    gap: 16,
  },

  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },

  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },

  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },

  tag: {
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },

  tagText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#334155',
  },

  cardTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 6,
  },

  cardText: {
    fontSize: 13,
    color: '#64748B',
    lineHeight: 20,
    marginBottom: 14,
  },

  buttonPrimary: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: '#0F172A',
    paddingVertical: 12,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },

  buttonText: {
    color: '#fff',
    fontWeight: '700',
  },

  footerText: {
    marginTop: 10,
    textAlign: 'center',
    fontSize: 12,
    color: '#64748B',
  },

  link: {
    fontWeight: '700',
    color: '#0F172A',
  },
});