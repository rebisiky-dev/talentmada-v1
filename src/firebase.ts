import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCWb2bjsgUjZCJ9sGbPsMqhy6x9vbkbJpQ",
  authDomain: "talentmada-ddcbf.firebaseapp.com",
  projectId: "talentmada-ddcbf",
  storageBucket: "talentmada-ddcbf.firebasestorage.app",
  messagingSenderId: "725683974089",
  appId: "1:725683974089:web:84366a74ebc8e504340218"
};
const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);