import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { useAuth } from '../../src/context/AuthContext';
const API = "https://talentmada.com/api/send_payment.php";
const API_PLAN_PRO = "https://talentmada.com/api/plan_pro.php";

export default function AbonnementScreen() {
  const [plan, setPlan] = useState("pro");
  const [provider, setProvider] = useState("mvola");
  const [phone, setPhone] = useState("");
  const [ref, setRef] = useState("");
  const [amount,setAmount] = useState(0);
  const { user } = useAuth();

    const plan_pro = async () => {
    try {
    const response = await fetch(API_PLAN_PRO);
    const json = await response.json();

    console.log("📦 PLAN PRO API =>", json);

    if (json.success && json.plan?.price) {
        setAmount(Number(json.plan.price));
    } else {
        console.log("⚠️ fallback amount");
        setAmount(0);// par exemple
    }

    } catch (error) {
    console.log("❌ plan_pro error:", error);
    setAmount(0);
    }
    };

    useEffect(()=>{
    plan_pro();
    },[]);

  const sendPayment = async () => {
    if (!user?.id) return;
    if (!phone || !ref) {
      Alert.alert("Erreur", "Remplis tous les champs");
      return;
    }

    try {
      const res = await fetch(API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          user_id: user.id, // 🔥 remplace avec user.id
          plan,
          provider,
          phone,
          transaction_ref: ref,
          amount: amount
        })
      });

      const json = await res.json();

        if (json.success) {
        Alert.alert("Succès", json.message);
        router.push({
        pathname: "/candidat/paiement-success",
        params: {
        plan,
        amount,
        ref
        }
        });
        } else {
        console.log("🔥 API ERROR =>", json);

        Alert.alert(
        "Erreur",
        (json.message || "Erreur inconnue") +
        (json.error ? "\n\n" + json.error : "")
        );
        }
    } catch (e) {
      console.log(e);
      Alert.alert("Erreur réseau");
    }
  };

  return (
    <ScrollView style={styles.container}>

      {/* 🎯 TITLE */}
      <Text style={styles.title}>Passer Premium 🚀</Text>

      {/* 💼 PLANS */}
      <View style={styles.planContainer}>

        {/* BASIC */}
        <View style={styles.card}>
          <Text style={styles.planName}>Basic</Text>
          <Text style={styles.desc}>✔ Accès limité</Text>
          <Text style={styles.desc}>✔ Offres locales</Text>
          <Text style={styles.price}>Gratuit</Text>
        </View>

        {/* PRO */}
        <View style={[styles.card, styles.proCard]}>
          <Text style={styles.planName}>PRO ⭐</Text>
          <Text style={styles.desc}>✔ Offres internationales</Text>
          <Text style={styles.desc}>✔ Projets internationaux</Text>
          <Text style={styles.desc}>✔ Études à l'étranger</Text>
          <Text style={styles.desc}>✔ Opportunités premium</Text>

        <Text style={styles.price}>
        {amount.toLocaleString()} (1.5€) Ar / mois
        </Text>
          <TouchableOpacity
            style={styles.chooseBtn}
            onPress={() => setPlan("pro")}
          >
            <Text style={{ color: "#fff", fontWeight: "bold" }}>
              Choisir PRO
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* 💳 PAYMENT */}
      <Text style={styles.section}>Méthode de paiement</Text>

      <View style={styles.row}>
        {["mvola", "airtel", "orange"].map((item) => (
          <TouchableOpacity
            key={item}
            onPress={() => setProvider(item)}
            style={[
              styles.method,
              provider === item && styles.methodActive
            ]}
          >
            <Text style={{
              color: provider === item ? "#fff" : "#0F172A"
            }}>
              {item.toUpperCase()}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* 📱 PHONE */}
      <Text style={styles.label}>Téléphone</Text>
      <TextInput
        placeholder="034 XX XXX XX"
        value={phone}
        onChangeText={setPhone}
        style={styles.input}
      />

      {/* 🔢 REF */}
      <Text style={styles.label}>Référence transaction</Text>
      <TextInput
        placeholder="MP12345678"
        value={ref}
        onChangeText={setRef}
        style={styles.input}
      />

      {/* 🚀 SUBMIT */}
      <TouchableOpacity style={styles.payBtn} onPress={sendPayment}>
        <Text style={styles.payText}>Valider paiement</Text>
      </TouchableOpacity>

    </ScrollView>
  );
}

/* ================= STYLE ================= */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    padding: 16
  },

  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center"
  },

  planContainer: {
    gap: 15
  },

  card: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0"
  },

  proCard: {
    borderColor: "#0A66C2",
    borderWidth: 2
  },

  planName: {
    fontSize: 18,
    fontWeight: "bold"
  },

  desc: {
    marginTop: 4,
    color: "#475569"
  },

  price: {
    marginTop: 10,
    fontWeight: "bold",
    color: "#0A66C2"
  },

  chooseBtn: {
    marginTop: 10,
    backgroundColor: "#0A66C2",
    padding: 10,
    borderRadius: 10,
    alignItems: "center"
  },

  section: {
    marginTop: 20,
    fontWeight: "bold"
  },

  row: {
    flexDirection: "row",
    gap: 10,
    marginTop: 10
  },

  method: {
    flex: 1,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#CBD5F5",
    alignItems: "center"
  },

  methodActive: {
    backgroundColor: "#0A66C2"
  },

  label: {
    marginTop: 15,
    fontWeight: "600"
  },

  input: {
    backgroundColor: "#fff",
    padding: 10,
    borderRadius: 10,
    marginTop: 5,
    borderWidth: 1,
    borderColor: "#E2E8F0"
  },

  payBtn: {
    marginTop: 20,
    backgroundColor: "#16A34A",
    padding: 14,
    borderRadius: 12,
    alignItems: "center"
  },

  payText: {
    color: "#fff",
    fontWeight: "bold"
  }
});