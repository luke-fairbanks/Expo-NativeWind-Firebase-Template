import { useEffect, useState } from "react";
import { View, Text, ScrollView, Alert } from "react-native";
import { auth, db } from "../firebaseConfig";
import { onAuthStateChanged, signOut, User } from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import Button from "../components/ui/Button";

export default function HomeScreen() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (u) {
        fetchUserData(u.uid);
      }
    });
    return unsub;
  }, []);

  async function fetchUserData(uid: string) {
    try {
      const docRef = doc(db, "users", uid);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data.updatedAt) {
          setLastUpdated(new Date(data.updatedAt).toLocaleString());
        }
      }
    } catch (err) {
      console.error("Error fetching user data:", err);
    }
  }

  async function writeTestDoc() {
    if (!user) return;

    setLoading(true);
    try {
      const timestamp = Date.now();
      await setDoc(doc(db, "users", user.uid), {
        email: user.email,
        updatedAt: timestamp,
      });
      setLastUpdated(new Date(timestamp).toLocaleString());
      Alert.alert("Success", "Data written to Firestore ✅");
    } catch (err: any) {
      Alert.alert("Error", err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleSignOut() {
    try {
      await signOut(auth);
    } catch (err: any) {
      Alert.alert("Error", err.message);
    }
  }

  if (!user) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50">
        <Text className="text-gray-600">Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-gray-50">
      <View className="px-6 py-12">
        {/* Header */}
        <View className="bg-white rounded-2xl p-6 shadow-sm mb-6">
          <View className="items-center">
            <View className="w-20 h-20 bg-blue-600 rounded-full items-center justify-center mb-4">
              <Text className="text-white text-3xl font-bold">
                {user.email?.charAt(0).toUpperCase()}
              </Text>
            </View>
            <Text className="text-2xl font-bold text-gray-900 mb-1">
              Welcome!
            </Text>
            <Text className="text-gray-600 text-center">{user.email}</Text>
          </View>
        </View>

        {/* User Info */}
        <View className="bg-white rounded-2xl p-6 shadow-sm mb-6">
          <Text className="text-lg font-semibold text-gray-900 mb-4">
            Account Information
          </Text>

          <View>
            <View className="flex-row justify-between py-3 border-b border-gray-100">
              <Text className="text-gray-600">Email</Text>
              <Text className="text-gray-900 font-medium">{user.email}</Text>
            </View>

            <View className="flex-row justify-between py-3 border-b border-gray-100">
              <Text className="text-gray-600">User ID</Text>
              <Text className="text-gray-900 font-medium text-xs">
                {user.uid.substring(0, 8)}...
              </Text>
            </View>

            <View className="flex-row justify-between py-3">
              <Text className="text-gray-600">Last Updated</Text>
              <Text className="text-gray-900 font-medium text-xs">
                {lastUpdated || "Never"}
              </Text>
            </View>
          </View>
        </View>

        {/* Actions */}
        <View className="bg-white rounded-2xl p-6 shadow-sm mb-6">
          <Text className="text-lg font-semibold text-gray-900 mb-4">
            Actions
          </Text>

          <View className="mb-3">
            <Button
              onPress={writeTestDoc}
              title="Test Firestore Write"
              variant="success"
              loading={loading}
            />
          </View>

          <Button
            onPress={handleSignOut}
            title="Sign Out"
            variant="danger"
          />
        </View>
      </View>
    </ScrollView>
  );
}
