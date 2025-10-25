import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native';

import './global.css';

import { useEffect, useState } from "react";
import { onAuthStateChanged, User } from "firebase/auth";
import { auth } from "./firebaseConfig";

import AuthScreen from "./screens/AuthScreen";
import HomeScreen from "./screens/HomeScreen";

export default function App() {
  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });
    return unsub;
  }, []);

  if (loading) {
    return null; // or a loading screen
  }

  return (
    <SafeAreaView className="flex-1">
      {!user ? <AuthScreen /> : <HomeScreen />}
      <StatusBar style="auto" />
    </SafeAreaView>
  );
}
