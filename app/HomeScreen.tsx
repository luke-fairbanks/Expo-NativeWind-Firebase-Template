import { useEffect, useState } from "react";
import { View, Text, Pressable } from "react-native";
import { auth, db } from "../firebaseConfig";
import { onAuthStateChanged, signOut, User } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";

export default function HomeScreen() {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState("");

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u));
    return unsub;
  }, []);

  async function writeTestDoc() {
    if (!user) {
      setStatus("No user signed in.");
      return;
    }

    try {
      await setDoc(doc(db, "users", user.uid), {
        email: user.email,
        updatedAt: Date.now(),
      });
      setStatus("Wrote to Firestore ✅");
    } catch (err: any) {
      setStatus(err.message);
    }
  }

  return (
    <View className="flex-1 items-center justify-center bg-white px-6">
      {user ? (
        <>
          <Text className="text-xl font-semibold text-gray-900 mb-2">
            Hi {user.email}
          </Text>
          <Pressable
            className="bg-green-600 rounded-lg py-3 px-4 active:opacity-80 mb-3"
            onPress={writeTestDoc}
          >
            <Text className="text-white font-semibold text-base">
              Write test Firestore doc
            </Text>
          </Pressable>

          <Pressable
            className="bg-red-600 rounded-lg py-3 px-4 active:opacity-80"
            onPress={() => signOut(auth)}
          >
            <Text className="text-white font-semibold text-base">Sign Out</Text>
          </Pressable>

          {status ? (
            <Text className="text-gray-700 mt-4 text-sm text-center">
              {status}
            </Text>
          ) : null}
        </>
      ) : (
        <Text className="text-gray-700 text-base">
          No user yet. Go sign in / sign up.
        </Text>
      )}
    </View>
  );
}
