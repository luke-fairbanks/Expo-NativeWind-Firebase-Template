import { useState } from "react";
import { View, Text, TextInput, Pressable } from "react-native";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebaseConfig";

export default function SignInScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");

  async function handleSignUp() {
    try {
      const res = await createUserWithEmailAndPassword(auth, email, password);
      setMsg(`Signed up as ${res.user.email}`);
    } catch (err: any) {
      setMsg(err.message);
    }
  }

  async function handleSignIn() {
    try {
      const res = await signInWithEmailAndPassword(auth, email, password);
      setMsg(`Signed in as ${res.user.email}`);
    } catch (err: any) {
      setMsg(err.message);
    }
  }

  return (
    <View className="flex-1 bg-white px-6 justify-center">
      <Text className="text-2xl font-bold mb-6 text-gray-900">Welcome</Text>

      <Text className="text-gray-700 mb-2">Email</Text>
      <TextInput
        className="border border-gray-300 rounded-lg px-4 py-3 mb-4"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />

      <Text className="text-gray-700 mb-2">Password</Text>
      <TextInput
        className="border border-gray-300 rounded-lg px-4 py-3 mb-6"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <Pressable
        className="bg-blue-600 rounded-lg py-3 mb-3 active:opacity-80"
        onPress={handleSignIn}
      >
        <Text className="text-white text-center font-semibold text-base">
          Sign In
        </Text>
      </Pressable>

      <Pressable
        className="bg-gray-900 rounded-lg py-3 active:opacity-80"
        onPress={handleSignUp}
      >
        <Text className="text-white text-center font-semibold text-base">
          Create Account
        </Text>
      </Pressable>

      {msg ? (
        <Text className="text-center text-sm text-gray-600 mt-4">{msg}</Text>
      ) : null}
    </View>
  );
}
