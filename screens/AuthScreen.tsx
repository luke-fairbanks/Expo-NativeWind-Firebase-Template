import { useState } from "react";
import { View, Text, Pressable, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebaseConfig";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";

export default function AuthScreen() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const validateForm = () => {
    setError("");

    if (!email || !password) {
      setError("Please fill in all fields");
      return false;
    }

    if (!email.includes("@")) {
      setError("Please enter a valid email");
      return false;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return false;
    }

    if (isSignUp && password !== confirmPassword) {
      setError("Passwords do not match");
      return false;
    }

    return true;
  };

  async function handleSignUp() {
    if (!validateForm()) return;

    setLoading(true);
    setError("");

    try {
      await createUserWithEmailAndPassword(auth, email, password);
      // Navigation will happen automatically via onAuthStateChanged
    } catch (err: any) {
      const errorMessage = err.code === "auth/email-already-in-use"
        ? "This email is already registered"
        : err.code === "auth/weak-password"
        ? "Password is too weak"
        : err.message;
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }

  async function handleSignIn() {
    if (!validateForm()) return;

    setLoading(true);
    setError("");

    try {
      await signInWithEmailAndPassword(auth, email, password);
      // Navigation will happen automatically via onAuthStateChanged
    } catch (err: any) {
      const errorMessage = err.code === "auth/user-not-found" || err.code === "auth/wrong-password"
        ? "Invalid email or password"
        : err.code === "auth/invalid-credential"
        ? "Invalid email or password"
        : err.message;
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }

  const toggleMode = () => {
    setIsSignUp(!isSignUp);
    setError("");
    setConfirmPassword("");
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-gray-50"
    >
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 48 }}
        keyboardShouldPersistTaps="handled"
      >
        {/* Template Badge */}
        <View className="items-center mb-8">
          <View className="bg-blue-50 px-4 py-2 rounded-full mb-2">
            <Text className="text-blue-600 font-semibold text-xs">
              ⚡️ EXPO + NATIVEWIND + FIREBASE
            </Text>
          </View>
          <Text className="text-gray-500 text-xs">
            Production-ready template
          </Text>
        </View>

        <View className="bg-white rounded-2xl p-6 shadow-sm">
          {/* Header */}
          <View className="items-center mb-8">
            <Text className="text-3xl font-bold text-gray-900 mb-2">
              {isSignUp ? "Create Account" : "Welcome Back"}
            </Text>
            <Text className="text-gray-600 text-center">
              {isSignUp
                ? "Sign up to get started"
                : "Sign in to continue"}
            </Text>
          </View>

          {/* Form */}
          <View>
            <Input
              label="Email"
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                setError("");
              }}
              placeholder="you@example.com"
            />

            <Input
              label="Password"
              secureTextEntry
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                setError("");
              }}
              placeholder="••••••••"
            />

            {isSignUp && (
              <Input
                label="Confirm Password"
                secureTextEntry
                value={confirmPassword}
                onChangeText={(text) => {
                  setConfirmPassword(text);
                  setError("");
                }}
                placeholder="••••••••"
              />
            )}

            {error ? (
              <View className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
                <Text className="text-red-600 text-sm text-center">{error}</Text>
              </View>
            ) : null}

            <View className="mt-2">
              <Button
                onPress={isSignUp ? handleSignUp : handleSignIn}
                title={isSignUp ? "Create Account" : "Sign In"}
                variant="primary"
                loading={loading}
              />
            </View>
          </View>

          {/* Toggle Sign In/Sign Up */}
          <View className="mt-6 flex-row justify-center items-center">
            <Text className="text-gray-600">
              {isSignUp ? "Already have an account?" : "Don't have an account?"}
            </Text>
            <Pressable onPress={toggleMode} className="ml-1">
              <Text className="text-blue-600 font-semibold">
                {isSignUp ? "Sign In" : "Sign Up"}
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
