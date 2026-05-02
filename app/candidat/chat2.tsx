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
const API_GET_RECRUTEUR_INFO = 'https://talentmada.com/api/get_infoRecruteur.php';

type Message = {
  id: string;
  text: string;
  senderId: number;
  createdAt?: any;
};

export default function ChatScreen() {
  const { user } = useAuth();
  const params = useLocalSearchParams();

  const recruteurId = params?.recruteur_id as string;
  const offreId = params?.offre_id as string | undefined;

  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [recruteurName, setRecruteurName] = useState('');

  const flatListRef = useRef<FlatList>(null);

  const conversationId =
    user?.id && recruteurId
      ? getConversationId(user.id, recruteurId, offreId)
      : null;
  /*============= LOAD INFO RECRUTEUR ===============*/
  const loadRecruteurInfos = async ()=>{
        const url = `${API_GET_RECRUTEUR_INFO}?recruteur_id=${recruteurId}`
        const response = await fetch(url);
        const json = await response.json();
        //console.log(json);
        setRecruteurName(json.recruteurs.nom);

      }
  /* ================= REALTIME ================= */
  useEffect(() => {
        loadRecruteurInfos();
    console.log(user?.id);
    if (!conversationId) return;

    const q = query(
      collection(db, "conversations", conversationId, "messages"),
      orderBy("createdAt", "asc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data()
      })) as Message[];

      setMessages(msgs);
    });

    return unsubscribe;
  }, [conversationId]);

  /* ================= SEND ================= */
  const sendMessage = async () => {
  if (!text.trim() || !conversationId || !user) return;

  try {
    const docRef = await addDoc(
      collection(db, "conversations", conversationId, "messages"),
      {
        text: text.trim(),
        senderId: user.id,
        createdAt: serverTimestamp()
      }
    );

    console.log("✅ Message envoyé avec ID :", docRef.id);

    setText("");
  } catch (error) {
    console.log("❌ Erreur envoi message :", error);
  }
};
  /* ================= RENDER ================= */
  const renderItem = ({ item }: { item: Message }) => {
    if (!user) return null;
    const isMe = item.senderId === user.id;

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
          <Text style={styles.title}>Chat avec  Recruteur {recruteurName}</Text>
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
  safe: {
    flex: 1,
    backgroundColor: "#F8FAFC"
  },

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
    backgroundColor: "#2563EB"
  },

  other: {
    alignSelf: "flex-start",
    backgroundColor: "#E2E8F0"
  },

  msg: {
    fontSize: 14
  },

  myText: {
    color: "#fff"
  },

  otherText: {
    color: "#0F172A"
  },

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
    backgroundColor: "#2563EB",
    padding: 12,
    borderRadius: 50
  }
});