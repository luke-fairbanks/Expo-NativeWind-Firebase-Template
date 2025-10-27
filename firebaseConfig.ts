// firebaseConfig.ts
// This file initializes Firebase once and exports the instances you can use everywhere.

import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app";
import { getAuth, Auth, initializeAuth, getReactNativePersistence} from "firebase/auth";
import {
  getFirestore,
  Firestore,
  initializeFirestore,
  memoryLocalCache
} from "firebase/firestore";
// AsyncStorage is required for Firebase Auth persistence in React Native
import AsyncStorage from "@react-native-async-storage/async-storage";

let app: FirebaseApp;
let auth: Auth;
let db: Firestore;

if (!getApps().length) {

  const firebaseConfig = {
    apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
    measurementId: process.env.EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID
    };

  app = initializeApp(firebaseConfig);

  // Get Auth instance (persistence is automatic in React Native via AsyncStorage)
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage)
  });

  // Initialize Firestore with explicit memory cache for React Native
  // This suppresses the IndexedDB warning
  db = initializeFirestore(app, {
    localCache: memoryLocalCache()
  });
} else {
  app = getApp();
  auth = getAuth(app);
  db = getFirestore(app);
}

export { app, auth, db };
