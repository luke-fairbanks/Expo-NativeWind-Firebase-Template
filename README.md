# React Native + Firebase + NativeWind Template

A production-ready template for React Native apps with Firebase authentication and Firestore, styled with NativeWind (Tailwind CSS).

## Features

- ✅ **Firebase Authentication** - Email/password sign up and sign in
- ✅ **Firestore Database** - Cloud database integration
- ✅ **NativeWind** - Tailwind CSS styling for React Native
- ✅ **TypeScript** - Type-safe development
- ✅ **Reusable Components** - Button and Input components
- ✅ **Clean Architecture** - Well-organized folder structure

## Project Structure

```
expo-nativewind-firebase-template/
├── app/                    # Legacy screens (can be removed)
├── screens/                # Main application screens
│   ├── AuthScreen.tsx      # Sign in / Sign up screen
│   └── HomeScreen.tsx      # Home screen after authentication
├── components/
│   └── ui/                 # Reusable UI components
│       ├── Button.tsx      # Custom button component
│       └── Input.tsx       # Custom input component
├── firebaseConfig.ts       # Firebase configuration
├── App.tsx                 # Root component
└── global.css              # Global styles
```

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- Expo CLI: `npm install -g expo-cli`
- iOS Simulator (Mac) or Android Studio (for Android development)

### Installation

1. Clone or download this template
2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   ```bash
   cp .env.example .env
   ```

4. Edit `.env` and add your Firebase project credentials:
   ```
   EXPO_PUBLIC_FIREBASE_API_KEY=your-api-key
   EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
   EXPO_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
   EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.firebasestorage.app
   EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
   EXPO_PUBLIC_FIREBASE_APP_ID=your-app-id
   EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID=your-measurement-id
   ```

### Running the App

```bash
# Start the development server
npm start

# Run on iOS
npm run ios

# Run on Android
npm run android
```

## Firebase Setup

1. Create a new Firebase project at [Firebase Console](https://console.firebase.google.com/)
2. Enable **Email/Password** authentication in Authentication settings
3. Create a Firestore database
4. Copy your Firebase config values into the `.env` file

## Security

- **Never commit `.env`** - The `.env` file is in `.gitignore` to keep your secrets safe
- Use `.env.example` as a template for others to set up their own environment
- Environment variables use the `EXPO_PUBLIC_` prefix to be accessible in Expo

## Components

### Button Component
```tsx
<Button
  onPress={() => console.log('pressed')}
  title="Click Me"
  variant="primary" // primary, secondary, danger, success
  loading={false}
  disabled={false}
/>
```

### Input Component
```tsx
<Input
  label="Email"
  value={email}
  onChangeText={setEmail}
  placeholder="you@example.com"
  error="Invalid email" // optional
/>
```

## Customization

### Colors
Update Tailwind colors in `tailwind.config.js`

### Styling
All components use NativeWind (Tailwind CSS) classes. Modify the `className` prop to customize styles.

## Scripts

- `npm start` - Start Expo development server
- `npm run ios` - Run on iOS simulator
- `npm run android` - Run on Android emulator
- `npm run lint` - Check code quality
- `npm run format` - Format code with Prettier

## Technologies

- **React Native** - Mobile app framework
- **Expo** - Development platform
- **Firebase** - Backend services (Auth + Firestore)
- **NativeWind** - Tailwind CSS for React Native
- **TypeScript** - Type safety
- **AsyncStorage** - Firebase auth persistence

## License

MIT License - Feel free to use this template for your projects!
