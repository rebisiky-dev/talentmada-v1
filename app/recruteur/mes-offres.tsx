import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useAuth } from '../../src/context/AuthContext';

type Offre = {
  id: number;
  titre: string;
  description: string;
  lieu: string;
  salaire: string;
  entreprise: string;
  pays: string;
  date_publication: string;
};

const API_OFFRES = 'https://talentmada.com/api/recruteur/mes-offres.php';

export default function MesOffres() {
  const { user } = useAuth();
  const [offres, setOffres] = useState<Offre[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchOffres = async () => {
      if (!user?.id) return;

      setLoading(true);
      try {
        const response = await fetch(`${API_OFFRES}?id_recruteur=${user.id}`);
        const data = await response.json();

        if (data.success) {
          setOffres(data.offres);
        } else {
          setOffres([]);
          console.log('Erreur API mes-offres:', data.message);
        }
      } catch (error) {
        setOffres([]);
        console.log('Erreur réseau mes-offres:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchOffres();
  }, [user]);

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 30 }}>
      <Text style={styles.title}>Mes Offres</Text>

      {loading ? (
        <ActivityIndicator size="large" color="#5A2D0C" />
      ) : offres.length === 0 ? (
        <Text style={styles.emptyText}>Vous n'avez publié aucune offre pour le moment.</Text>
      ) : (
        offres.map((offre) => (
          <View key={offre.id} style={styles.offreCard}>
            <Text style={styles.offreTitle}>{offre.titre}</Text>
            <Text style={styles.offreEntreprise}>{offre.entreprise} - {offre.lieu}, {offre.pays}</Text>
            {offre.salaire ? <Text style={styles.offreSalaire}>Salaire: {offre.salaire}</Text> : null}
            <Text style={styles.offreDate}>Publié le: {new Date(offre.date_publication).toLocaleDateString()}</Text>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 20,
    textAlign: 'center',
  },
  emptyText: {
    textAlign: 'center',
    fontSize: 16,
    color: '#555',
  },
  offreCard: {
    backgroundColor: '#F5F7FA',
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  offreTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0A7CFF',
    marginBottom: 5,
  },
  offreEntreprise: {
    fontSize: 14,
    color: '#555',
    marginBottom: 5,
  },
  offreSalaire: {
    fontSize: 14,
    color: '#5A2D0C',
    marginBottom: 5,
  },
  offreDate: {
    fontSize: 12,
    color: '#888',
    marginBottom: 10,
  },
  viewButton: {
    alignSelf: 'flex-start',
    backgroundColor: '#5A2D0C',
    paddingVertical: 6,
    paddingHorizontal: 15,
    borderRadius: 20,
  },
  viewButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
