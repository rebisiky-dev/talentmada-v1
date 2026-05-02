import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function PaiementSuccess() {
  const params = useLocalSearchParams();

  const plan = params?.plan;
  const amount = params?.amount;
  const ref = params?.ref;

  return (
    <View style={styles.container}>

      {/* ICON SUCCESS */}
      <View style={styles.iconBox}>
        <Ionicons name="checkmark-circle" size={90} color="#16A34A" />
      </View>

      {/* TITLE */}
      <Text style={styles.title}>Paiement envoyé 🎉</Text>

      <Text style={styles.subtitle}>
        Votre demande d’abonnement est en cours de validation
      </Text>

      {/* DETAILS */}
      <View style={styles.card}>
        <Text style={styles.row}>
          Plan : <Text style={styles.bold}>{plan || "PRO"}</Text>
        </Text>

        <Text style={styles.row}>
          Montant : <Text style={styles.bold}>{amount || "7000"} Ar</Text>
        </Text>

        <Text style={styles.row}>
          Référence : <Text style={styles.bold}>{ref || "-"}</Text>
        </Text>
      </View>

      {/* INFO */}
      <View style={styles.infoBox}>
        <Text style={styles.infoText}>
          ⏳ Votre paiement sera validé sous peu par l’administrateur.
        </Text>
      </View>

      {/* BUTTON */}
      <TouchableOpacity
        style={styles.btn}
        onPress={() => router.replace("/candidat/home")}
      >
        <Text style={styles.btnText}>Retour à l'accueil</Text>
      </TouchableOpacity>

    </View>
  );
}

/* ================= STYLE ================= */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    justifyContent: "center",
    alignItems: "center",
    padding: 20
  },

  iconBox: {
    marginBottom: 10
  },

  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#0F172A",
    marginTop: 10
  },

  subtitle: {
    textAlign: "center",
    color: "#64748B",
    marginTop: 8,
    marginBottom: 20
  },

  card: {
    width: "100%",
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: 15
  },

  row: {
    fontSize: 14,
    marginBottom: 8,
    color: "#0F172A"
  },

  bold: {
    fontWeight: "bold"
  },

  infoBox: {
    backgroundColor: "#DCFCE7",
    padding: 12,
    borderRadius: 10,
    marginBottom: 20
  },

  infoText: {
    color: "#166534",
    textAlign: "center"
  },

  btn: {
    backgroundColor: "#16A34A",
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 10
  },

  btnText: {
    color: "#fff",
    fontWeight: "bold"
  }
});