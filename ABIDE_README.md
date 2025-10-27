# Abide – A Spiritual Day Planner

**Abide** is a cross-platform mobile app for returned missionaries of The Church of Jesus Christ of Latter-day Saints. It helps users plan their day with intention, schedule events, and stay purpose-driven.

This is the **first milestone** focusing on calendar CRUD functionality, native navigation, gestures, and multilingual support.

---

## 🚀 Features

### ✅ Implemented (Milestone 1)

- **Calendar System**
  - Create, read, update, and delete events
  - Day-by-day timeline view with hourly organization
  - Event categorization (Spiritual, School, Work, Service, Social, Health, Other)
  - All-day event support
  - Color-coded events by category

- **Navigation**
  - React Navigation with native bottom tabs
  - 5 main tabs: Home, Calendar, People, Map, Sync
  - Nested stack navigation for Calendar → EditEvent

- **Gestures**
  - Swipe left/right on timeline to navigate between days
  - Drag gesture scaffolding on event blocks (future: drag-to-reschedule)
  - Horizontal scrollable date strip

- **Internationalization (i18n)**
  - Full multilingual support from day one
  - English, Spanish, and Portuguese translations
  - All UI strings use translation keys (no hardcoded text)
  - Ready for language switcher in future Settings screen

- **Firebase Integration**
  - Firestore with offline persistence
  - Real-time event syncing
  - Demo user mode (`demoUser`)

- **State Management**
  - Zustand for global state
  - Selected date management
  - Language preference (future settings integration)

### 🔮 Planned (Future Milestones)

- Firebase Auth (Google/Apple sign-in)
- Daily spiritual focus and nightly reflection
- Contacts/ministering relationships
- Recurring events with RRULE
- Push notifications (morning planning, evening reflection)
- RevenueCat premium features
- Settings screen with language picker
- Calendar export/import

---

## 📦 Tech Stack

- **Framework:** Expo (SDK 54)
- **Language:** TypeScript
- **Navigation:** React Navigation (bottom tabs + native stack)
- **State:** Zustand
- **Database:** Firebase Firestore (offline persistence)
- **Gestures:** react-native-gesture-handler + react-native-reanimated
- **Dates:** dayjs (with timezone/utc plugins)
- **i18n:** i18next + react-i18next
- **Icons:** @expo/vector-icons (Ionicons)

---

## 📁 Project Structure

```
src/
  components/
    DateStrip.tsx              # Horizontal scrollable date selector
    DayTimeline.tsx            # Vertical timeline with swipe gestures
    EventBlock.tsx             # Individual event card with drag scaffolding
    FloatingAddButton.tsx      # FAB for adding new events

  screens/
    CalendarScreen.tsx         # Main calendar view
    EditEventScreen.tsx        # Create/Edit event form
    HomeScreenTab.tsx          # Home tab placeholder
    PeopleScreen.tsx           # People tab placeholder
    MapScreen.tsx              # Map tab placeholder
    SyncScreen.tsx             # Sync tab placeholder

  navigation/
    AppNavigator.tsx           # Bottom tabs + Calendar stack

  services/
    firebase.ts                # Firebase initialization
    calendarApi.ts             # Event CRUD operations

  state/
    useCalendarStore.ts        # Zustand store (date navigation + language)

  utils/
    colors.ts                  # Category color mapping
    date.ts                    # Date formatting and manipulation

  localization/
    i18n.ts                    # i18next configuration
    en.json                    # English translations
    es.json                    # Spanish translations
    pt.json                    # Portuguese translations

  types.ts                     # TypeScript interfaces
```

---

## 🛠️ Setup Instructions

### Prerequisites

- Node.js (v20.15.1 or higher recommended)
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator (macOS) or Android Emulator

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd PMG-v2
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Firebase**

   Create a `.env` file in the root with your Firebase credentials:
   ```
   EXPO_PUBLIC_FIREBASE_API_KEY=your_api_key
   EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
   EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
   EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
   EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   EXPO_PUBLIC_FIREBASE_APP_ID=your_app_id
   EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID=your_measurement_id
   ```

4. **Start the development server**
   ```bash
   npx expo start
   ```

5. **Run on device/simulator**
   - Press `i` for iOS Simulator
   - Press `a` for Android Emulator
   - Scan QR code with Expo Go app on physical device

---

## 🌍 Internationalization

All user-facing text is localized using `i18next`. Translation files are in `src/localization/`.

### Current Languages

- **English** (`en`)
- **Spanish** (`es`)
- **Portuguese** (`pt`)

### Adding New Translations

1. Add new keys to `src/localization/en.json`
2. Add corresponding translations to `es.json` and `pt.json`
3. Use in components:
   ```tsx
   import { useTranslation } from 'react-i18next';

   const { t } = useTranslation();
   <Text>{t('calendar.noEvents')}</Text>
   ```

### Future: Language Switcher

The `useCalendarStore` has a `setLanguage` function ready for a future Settings screen:

```tsx
const setLanguage = useCalendarStore((state) => state.setLanguage);
setLanguage('es'); // Switch to Spanish
```

---

## 🗄️ Data Model

### Firestore Structure

```
/users/{userId}
  /dayPlans/{dayId}          # 'YYYY-MM-DD'
    - id: string
    - userId: string
    - date: string
    - eventIds: string[]
    - dailyFocus?: string     (future)
    - reflection?: string     (future)
    - createdAt: string
    - updatedAt: string

  /events/{eventId}
    - id: string (uuid)
    - userId: string
    - dayId: string           # 'YYYY-MM-DD'
    - title: string
    - description?: string
    - start: string           # ISO datetime
    - end: string             # ISO datetime
    - allDay?: boolean
    - category: EventCategory
    - repeatRuleId?: string   (future)
    - contactIds?: string[]   (future)
    - createdAt: string
    - updatedAt: string
```

### Event Categories

```typescript
type EventCategory =
  | 'spiritual'
  | 'school'
  | 'work'
  | 'service'
  | 'social'
  | 'health'
  | 'other';
```

---

## 🎨 Design Decisions

### Color Palette

Each event category has a distinct color:

```typescript
spiritual: '#6b4ca5'  // Purple
school:    '#4c6fa5'  // Blue
work:      '#a54c4c'  // Red
service:   '#a58f4c'  // Gold
social:    '#4ca57e'  // Teal
health:    '#4ca5a1'  // Cyan
other:     '#666666'  // Gray
```

### Gestures

- **Horizontal swipe** on timeline: Navigate to next/previous day
- **Tap event**: Open edit screen
- **Drag event** (scaffolded): Future feature for time adjustment

### Date Navigation

- **Date strip**: Horizontally scrollable with ±14 days
- **Selected date**: Purple background
- **Today**: Purple border (if not selected)
- **Swipe gestures**: Quick day-to-day navigation

---

## 🧪 Testing

Currently using demo user mode (`demoUser`) for development.

Future testing should include:
- Unit tests for date utilities
- Integration tests for calendar CRUD
- E2E tests with Detox
- i18n coverage tests

---

## 📝 Development Notes

### Current Limitations

1. **No authentication**: Using `demoUser` constant
2. **Time input**: Simple text input (future: native time picker)
3. **Drag-to-reschedule**: Gesture handler is scaffolded but not functional
4. **Hourly timeline**: Events are stacked, not positioned by exact minute
5. **Language switcher**: State exists but no UI yet

### Known Issues

- Firestore persistence warning on web (expected for multi-tab scenarios)
- Date strip scroll animation may be janky on low-end devices

### Performance Considerations

- Firestore queries are scoped to single day (efficient)
- Offline persistence reduces network calls
- Date strip uses FlatList for performant horizontal scrolling
- Reanimated worklets for smooth gesture handling

---

## 🤝 Contributing

This is a milestone-based project. Future contributions should:

1. Follow existing TypeScript patterns
2. Add translations for all new UI strings
3. Update this README with new features
4. Test on both iOS and Android

---

## 📄 License

[Your license here]

---

## 🙏 Acknowledgments

Built for returned missionaries seeking to live intentionally and serve purposefully.

*"Abide in me, and I in you." – John 15:4*
