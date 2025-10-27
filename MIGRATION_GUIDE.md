# Migration Guide: Old Structure → Abide Calendar App

## Overview

This document explains the transformation from the original template structure to the full Abide calendar application.

---

## File Changes

### ✅ Modified Files

1. **`App.tsx`**
   - Added `GestureHandlerRootView` wrapper (required for gestures)
   - Imported `i18n` configuration to initialize translations
   - Replaced `HomeScreen` with `AppNavigator` for authenticated users
   - Removed direct `SafeAreaView` (now handled by individual screens)

2. **`babel.config.js`**
   - Added `react-native-reanimated/plugin` to plugins array
   - Required for Reanimated 2 animations and gestures

3. **`tsconfig.json`**
   - Already had path aliases configured (`@/*` → `src/*`)
   - No changes needed ✅

### ➕ New Directories

```
src/
  ├── components/          # Reusable UI components
  ├── screens/            # Screen components
  ├── navigation/         # Navigation setup
  ├── services/           # API and Firebase logic
  ├── state/              # Zustand store
  ├── utils/              # Helper functions
  ├── localization/       # i18n translations
  └── types.ts            # TypeScript interfaces
```

### 🗂️ Existing Files (Preserved)

- `firebaseConfig.ts` - Already configured, reused by `src/services/firebase.ts`
- `screens/AuthScreen.tsx` - Still used for authentication
- `screens/HomeScreen.tsx` - Old home screen (not used in new flow)
- All config files (eslint, prettier, metro, etc.)

---

## Architecture Changes

### Old Flow
```
App.tsx
  ├─ AuthScreen (if not logged in)
  └─ HomeScreen (if logged in)
```

### New Flow
```
App.tsx
  ├─ AuthScreen (if not logged in)
  └─ AppNavigator (if logged in)
       └─ Bottom Tabs
            ├─ Home Tab → HomeScreenTab
            ├─ Calendar Tab → CalendarStack
            │    ├─ CalendarScreen
            │    └─ EditEventScreen
            ├─ People Tab → PeopleScreen
            ├─ Map Tab → MapScreen
            └─ Sync Tab → SyncScreen
```

---

## New Dependencies

### Packages Added

```json
{
  "@react-navigation/native": "^6.x",
  "@react-navigation/bottom-tabs": "^6.x",
  "@react-navigation/native-stack": "^6.x",
  "zustand": "^4.x",
  "dayjs": "^1.x",
  "uuid": "^9.x",
  "i18next": "^23.x",
  "react-i18next": "^13.x",
  "react-native-gesture-handler": "~2.x",
  "react-native-reanimated": "~3.x",
  "firebase": "^10.x",
  "@expo/vector-icons": "^14.x"
}
```

### Expo Packages Added

```json
{
  "react-native-screens": "~3.x",
  "react-native-safe-area-context": "~4.x"
}
```

---

## Environment Variables

No changes needed! The existing `.env` file with Firebase credentials is still used.

```
EXPO_PUBLIC_FIREBASE_API_KEY=...
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=...
EXPO_PUBLIC_FIREBASE_PROJECT_ID=...
...
```

---

## Key Concepts

### 1. Internationalization (i18n)

**Before:** Hardcoded English strings
```tsx
<Text>Calendar</Text>
<Button title="Save" />
```

**After:** Translation keys
```tsx
import { useTranslation } from 'react-i18next';

const { t } = useTranslation();
<Text>{t('tabs.calendar')}</Text>
<Button title={t('calendar.save')} />
```

### 2. State Management

**Before:** Component state only
```tsx
const [selectedDate, setSelectedDate] = useState('2025-10-25');
```

**After:** Zustand global store
```tsx
import { useCalendarStore } from '../state/useCalendarStore';

const selectedDate = useCalendarStore((state) => state.selectedDate);
const setSelectedDate = useCalendarStore((state) => state.setSelectedDate);
```

### 3. Navigation

**Before:** No navigation structure
```tsx
// Single screen
```

**After:** React Navigation with tabs + stack
```tsx
<Tab.Navigator>
  <Tab.Screen name="Calendar" component={CalendarStack} />
  ...
</Tab.Navigator>
```

### 4. Gestures

**Before:** Basic TouchableOpacity only
```tsx
<TouchableOpacity onPress={...}>
```

**After:** Pan gestures with Reanimated
```tsx
const gesture = Gesture.Pan()
  .onChange((e) => { ... })
  .onEnd(() => { ... });

<GestureDetector gesture={gesture}>
  <Animated.View style={animatedStyle}>
    ...
  </Animated.View>
</GestureDetector>
```

---

## Firestore Schema

### New Collections

```
/users/{userId}/dayPlans/{dayId}
/users/{userId}/events/{eventId}
```

### Demo User

For testing, events are scoped to `userId: 'demoUser'`. Replace with Firebase Auth UID in production.

---

## Running the App

### Before
```bash
npx expo start
```

### After (same!)
```bash
npx expo start
```

No changes to run commands. The app will automatically:
1. Initialize i18n on startup
2. Wrap in GestureHandlerRootView
3. Show AuthScreen if not logged in
4. Show AppNavigator with tabs if logged in

---

## Testing the Calendar

1. **Sign in** (or use existing auth)
2. Navigate to **Calendar tab**
3. **Swipe left/right** on timeline to change days
4. **Tap date** in date strip to jump to that day
5. **Tap "+" button** to create an event
6. **Tap existing event** to edit/delete

---

## Future Enhancements (Not Yet Implemented)

- Settings screen with language picker
- Firebase Authentication flow
- Recurring events
- Contacts integration
- Push notifications
- Premium features via RevenueCat
- Daily focus and reflection journaling

---

## Troubleshooting

### Build Errors

**Issue:** `react-native-reanimated` not working
**Solution:** Clear cache and rebuild
```bash
npx expo start --clear
```

**Issue:** Path aliases not resolving
**Solution:** Restart TypeScript server in VS Code
```
Cmd+Shift+P → TypeScript: Restart TS Server
```

**Issue:** Firestore persistence warning
**Solution:** Expected on web with multiple tabs. Ignore or use single tab.

### Runtime Errors

**Issue:** Events not appearing
**Solution:** Check Firestore security rules allow read/write for `demoUser`

**Issue:** Translations showing keys instead of text
**Solution:** Ensure `src/localization/i18n.ts` is imported in `App.tsx`

**Issue:** Gestures not working
**Solution:** Verify `GestureHandlerRootView` wraps entire app in `App.tsx`

---

## Migration Checklist

- [x] Install new dependencies
- [x] Configure Babel for Reanimated
- [x] Create `src/` directory structure
- [x] Set up i18n with 3 languages
- [x] Configure Zustand store
- [x] Create Firebase service layer
- [x] Build calendar components
- [x] Build screen components
- [x] Set up React Navigation
- [x] Update `App.tsx`
- [x] Test on iOS/Android

---

## Questions?

Refer to `ABIDE_README.md` for full feature documentation.
