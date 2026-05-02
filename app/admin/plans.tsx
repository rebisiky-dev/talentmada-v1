import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import {
    Alert,
    FlatList,
    Modal,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";

const API = "https://talentmada.com/api";

export default function PlansAdmin() {
  const [plans, setPlans] = useState<any[]>([]);
  const [modal, setModal] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);

  const [form, setForm] = useState({
    name: "",
    price: "",
    duration_days: "",
    description: ""
  });

  /* ================= LOAD ================= */
  const loadPlans = async () => {
    const res = await fetch(`${API}/plans_list.php`);
    const json = await res.json();
    if (json.success) setPlans(json.plans);
  };

  useEffect(() => {
    loadPlans();
  }, []);

  /* ================= SAVE ================= */
  const savePlan = async () => {
    const url = editId
      ? `${API}/plan_update.php`
      : `${API}/plan_create.php`;

    const body = editId
      ? { ...form, id: editId }
      : form;

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });

    const json = await res.json();

    if (json.success) {
      setModal(false);
      setEditId(null);
      setForm({ name: "", price: "", duration_days: "", description: "" });
      loadPlans();
    }
  };

  /* ================= DELETE ================= */
  const deletePlan = async (id: number) => {
    Alert.alert("Confirmation", "Supprimer ce plan ?", [
      { text: "Annuler" },
      {
        text: "Oui",
        onPress: async () => {
          await fetch(`${API}/plan_delete.php`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id })
          });
          loadPlans();
        }
      }
    ]);
  };

  /* ================= EDIT ================= */
  const editPlan = (item: any) => {
    setEditId(item.id);
    setForm(item);
    setModal(true);
  };

  return (
    <View style={styles.container}>

      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.title}>Admin Plans</Text>

        <TouchableOpacity
          onPress={() => setModal(true)}
          style={styles.addBtn}
        >
          <Ionicons name="add" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* LIST */}
      <FlatList
        data={plans}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.card}>

            <Text style={styles.name}>{item.name}</Text>
            <Text>{item.price} Ar</Text>
            <Text>{item.duration_days} jours</Text>

            <View style={styles.actions}>
              <TouchableOpacity onPress={() => editPlan(item)}>
                <Ionicons name="create" size={20} color="#0A66C2" />
              </TouchableOpacity>

              <TouchableOpacity onPress={() => deletePlan(item.id)}>
                <Ionicons name="trash" size={20} color="#EF4444" />
              </TouchableOpacity>
            </View>

          </View>
        )}
      />

      {/* MODAL */}
      <Modal visible={modal} animationType="slide">
        <View style={styles.modal}>

          <TextInput
            placeholder="Nom plan"
            value={form.name}
            onChangeText={(t) => setForm({ ...form, name: t })}
            style={styles.input}
          />

          <TextInput
            placeholder="Prix"
            keyboardType="numeric"
            value={form.price}
            onChangeText={(t) => setForm({ ...form, price: t })}
            style={styles.input}
          />

          <TextInput
            placeholder="Durée (jours)"
            keyboardType="numeric"
            value={form.duration_days}
            onChangeText={(t) => setForm({ ...form, duration_days: t })}
            style={styles.input}
          />

          <TextInput
            placeholder="Description"
            value={form.description}
            onChangeText={(t) => setForm({ ...form, description: t })}
            style={styles.input}
          />

          <TouchableOpacity style={styles.saveBtn} onPress={savePlan}>
            <Text style={{ color: "#fff", fontWeight: "bold" }}>
              Sauvegarder
            </Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => setModal(false)}>
            <Text style={{ textAlign: "center", marginTop: 10 }}>
              Fermer
            </Text>
          </TouchableOpacity>

        </View>
      </Modal>

    </View>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, padding: 15, backgroundColor: "#F8FAFC" },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10
  },

  title: { fontSize: 20, fontWeight: "bold" },

  addBtn: {
    backgroundColor: "#0A66C2",
    padding: 8,
    borderRadius: 8
  },

  card: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 10,
    marginBottom: 10
  },

  name: { fontWeight: "bold", fontSize: 16 },

  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10
  },

  modal: {
    flex: 1,
    padding: 20,
    justifyContent: "center"
  },

  input: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    padding: 10,
    marginBottom: 10,
    borderRadius: 8
  },

  saveBtn: {
    backgroundColor: "#16A34A",
    padding: 12,
    borderRadius: 10,
    alignItems: "center"
  }
});