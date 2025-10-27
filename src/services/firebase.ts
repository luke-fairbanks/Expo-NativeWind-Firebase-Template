import { db } from '../../firebaseConfig';
import { enableIndexedDbPersistence } from 'firebase/firestore';

// Enable offline persistence
// Note: This will fail on web if the user has multiple tabs open
// For React Native, this is not needed as persistence is enabled by default
try {
  if (typeof window !== 'undefined') {
    enableIndexedDbPersistence(db).catch((err) => {
      if (err.code === 'failed-precondition') {
        console.warn('Firestore persistence failed: Multiple tabs open');
      } else if (err.code === 'unimplemented') {
        console.warn('Firestore persistence not available');
      }
    });
  }
} catch (error) {
  console.warn('Error enabling Firestore persistence:', error);
}

export { db };
export const CURRENT_USER_ID = 'demoUser';
