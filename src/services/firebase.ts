import { enableNetwork, disableNetwork } from 'firebase/firestore';

// Use the existing Firebase configuration
import { app, db as firebaseDb } from '../../firebaseConfig';

// Re-export db and app for use in other services
export const db = firebaseDb;
export { app };

// Enable offline persistence
export const enableOfflinePersistence = async () => {
  try {
    await enableNetwork(db);
    console.log('Firebase offline persistence enabled');
  } catch (error) {
    console.error('Error enabling offline persistence:', error);
  }
};

// Disable offline persistence (for testing)
export const disableOfflinePersistence = async () => {
  try {
    await disableNetwork(db);
    console.log('Firebase offline persistence disabled');
  } catch (error) {
    console.error('Error disabling offline persistence:', error);
  }
};

// Constants
export const CURRENT_USER_ID = 'demoUser'; // Mock user ID for this milestone

export default app;