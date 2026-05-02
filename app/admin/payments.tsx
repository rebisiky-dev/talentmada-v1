import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const API = "https://talentmada.com/api/admin_get_payments.php";
const VALIDATE = "https://talentmada.com/api/admin_validate_payment.php";

export default function AdminPayments() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      setLoading(true);
      const res = await fetch(API);
      const json = await res.json();
      setData(json.data || []);
    } catch (e) {
      console.log("LOAD ERROR", e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const validate = async (id) => {
    try {
      const res = await fetch(VALIDATE, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payment_id: id }),
      });

      const json = await res.json();

      if (json.success) {
        Alert.alert("Succès", "Paiement validé ✔");
        load();
      } else {
        Alert.alert("Erreur", json.message);
      }
    } catch (e) {
      Alert.alert("Erreur réseau");
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    load();
  };

  const renderItem = ({ item }) => {
    const isPaid = item.status === "paid" || item.validated == 1;

    return (
      <View style={styles.card}>
        
        <View style={styles.rowTop}>
          <Text style={styles.name}>Candidat : {item.user_name}</Text>

          <View
            style={[
              styles.badge,
              { backgroundColor: isPaid ? "#DCFCE7" : "#FEF3C7" },
            ]}
          >
            <Text
              style={[
                styles.badgeText,
                { color: isPaid ? "#16A34A" : "#D97706" },
              ]}
            >
              {isPaid ? "Validé" : "En attente"}
            </Text>
          </View>
        </View>

        <Text style={styles.amount}>Montant :  {item.amount} Ar</Text>
        <Text style={styles.text}>Via :  {item.provider}</Text>
        <Text style={styles.text}>Référence de paiement :  {item.transaction_ref}</Text>

        {!isPaid && (
          <TouchableOpacity
            onPress={() => validate(item.id)}
            style={styles.button}
          >
            <Text style={styles.buttonText}>Valider paiement</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      
      {/* HEADER */}
      <Text style={styles.title}> Admin Payments</Text>
      <Text style={styles.subtitle}>Gestion des transactions TalentMada</Text>

      {/* LOADING */}
      {loading ? (
        <ActivityIndicator size="large" color="#2563EB" />
      ) : (
        <FlatList
          data={data}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          contentContainerStyle={{ paddingBottom: 30 }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F3F4F6",
    padding: 16,
  },

  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#111827",
  },

  subtitle: {
    fontSize: 13,
    color: "#6B7280",
    marginBottom: 15,
  },

  card: {
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 14,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },

  rowTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  name: {
    fontSize: 15,
    fontWeight: "600",
    color: "#111827",
  },

  amount: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#2563EB",
    marginTop: 6,
  },

  text: {
    fontSize: 13,
    color: "#6B7280",
    marginTop: 2,
  },

  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },

  badgeText: {
    fontSize: 12,
    fontWeight: "600",
  },

  button: {
    marginTop: 12,
    backgroundColor: "#16A34A",
    padding: 10,
    borderRadius: 10,
    alignItems: "center",
  },

  buttonText: {
    color: "#fff",
    fontWeight: "600",
  },
});