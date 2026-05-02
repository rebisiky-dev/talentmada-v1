import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useRef, useState } from "react";
import {
    FlatList,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
    addDoc,
    collection,
    onSnapshot,
    orderBy,
    query,
    serverTimestamp
} from "firebase/firestore";

import { useLocalSearchParams } from "expo-router";
import { useAuth } from "../../src/context/AuthContext";
import { db } from "../../src/firebase";
import { getConversationId } from "../../src/utils/chat";

const API_GET_CANDIDAT_INFO =
  "https://talentmada.com/api/get_infoCandidat.php";

type Message = {
  id: string;
  text: string;
  senderId: string;
  createdAt?: any;
};

export default function ChatRecruteurScreen() {
  const { user } = useAuth();
  const params = useLocalSearchParams();

  const candidatId = params?.candidat_id as number;
  const offreId = params?.offre_id as string | undefined;

  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [candidatName, setCandidatName] = useState("");

  const flatListRef = useRef<FlatList>(null);

  const conversationId =
    user?.id && candidatId
      ? getConversationId(candidatId,user.id, offreId)
      : null;

  /* ================= LOAD CANDIDAT INFO ================= */
  const loadCandidatInfos = async () => {
    try {
      if (!candidatId) return;

      const url = `${API_GET_CANDIDAT_INFO}?candidat_id=${candidatId}`;
      const response = await fetch(url);
      const json = await response.json();

      console.log("📦 candidat info =>", json);

      if (json?.candidat?.nom) {
        setCandidatName(json.candidat.nom);
      } else {
        setCandidatName("Candidat");
      }
    } catch (e) {
      console.log("❌ candidat info error", e);
      setCandidatName("Candidat");
    }
  };

  /* ================= REALTIME ================= */
  useEffect(() => {
  loadCandidatInfos();

  if (!conversationId) return;

  console.log("🔥 Chargement conversation Firebase =>", conversationId);

  const messagesRef = collection(
    db,
    "conversations",
    conversationId,
    "messages"
  );

  const q = query(messagesRef, orderBy("createdAt", "asc"));

  const unsubscribe = onSnapshot(q, (snapshot) => {
    const msgs: Message[] = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data()
    })) as Message[];

    console.log("📩 messages loaded =>", msgs.length);

    setMessages(msgs);

    // 🔥 auto scroll après chargement initial
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 300);
  });

  return () => unsubscribe();
}, [conversationId]);

  /* ================= SEND MESSAGE ================= */
  const sendMessage = async () => {
    if (!text.trim() || !conversationId || !user) return;

    try {
      await addDoc(
        collection(db, "conversations", conversationId, "messages"),
        {
          text: text.trim(),
          senderId: String(user.id), // recruteur = sender
          createdAt: serverTimestamp()
        }
      );

      setText("");

      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 200);
    } catch (error) {
      console.log("❌ send error:", error);
    }
  };

  /* ================= RENDER MESSAGE ================= */
  const renderItem = ({ item }: { item: Message }) => {
    const isMe = String(item.senderId) === String(user?.id);

    return (
      <View style={[styles.bubble, isMe ? styles.my : styles.other]}>
        <Text style={[styles.msg, isMe ? styles.myText : styles.otherText]}>
          {item.text}
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <Text style={styles.title}>
            Chat avec {candidatName}
          </Text>
        </View>

        {/* MESSAGES */}
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ padding: 16 }}
          onContentSizeChange={() =>
            flatListRef.current?.scrollToEnd({ animated: true })
          }
        />

        {/* INPUT */}
        <View style={styles.inputBox}>
          <TextInput
            placeholder="Écrire un message..."
            value={text}
            onChangeText={setText}
            style={styles.input}
          />

          <TouchableOpacity
            style={[styles.send, !text.trim() && { opacity: 0.5 }]}
            onPress={sendMessage}
            disabled={!text.trim()}
          >
            <Ionicons name="send" size={18} color="#fff" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/* ================= STYLE ================= */
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F8FAFC" },

  header: {
    padding: 16,
    borderBottomWidth: 1,
    borderColor: "#E2E8F0",
    backgroundColor: "#fff"
  },

  title: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#0F172A"
  },

  bubble: {
    maxWidth: "75%",
    padding: 12,
    borderRadius: 16,
    marginBottom: 10
  },

  my: {
    alignSelf: "flex-end",
    backgroundColor: "#16A34A" // vert recruteur
  },

  other: {
    alignSelf: "flex-start",
    backgroundColor: "#E2E8F0"
  },

  msg: {
    fontSize: 14
  },

  myText: { color: "#fff" },
  otherText: { color: "#0F172A" },

  inputBox: {
    flexDirection: "row",
    padding: 10,
    borderTopWidth: 1,
    borderColor: "#E2E8F0",
    backgroundColor: "#fff",
    alignItems: "center"
  },

  input: {
    flex: 1,
    backgroundColor: "#F1F5F9",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8
  },

  send: {
    marginLeft: 10,
    backgroundColor: "#16A34A",
    padding: 12,
    borderRadius: 50
  }
});