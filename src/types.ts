export interface UserProfile {
  id: string;              // Firebase auth uid; temporary mock is 'demoUser'
  displayName?: string;
  email?: string;
  premium?: boolean;       // future RevenueCat
  createdAt: string;       // ISO timestamp
}

export type EventCategory =
  | 'spiritual'
  | 'school'
  | 'work'
  | 'service'
  | 'social'
  | 'health'
  | 'other';

export interface CalendarEvent {
  id: string;              // uuid
  userId: string;          // owner
  dayId: string;           // 'YYYY-MM-DD' in user's local tz
  title: string;
  description?: string;
  start: string;           // ISO datetime e.g. '2025-10-25T07:30:00-06:00'
  end: string;             // ISO datetime e.g. '2025-10-25T08:00:00-06:00'
  allDay?: boolean;
  category: EventCategory;
  repeatRuleId?: string;   // future recurring template link
  contactIds?: string[];   // future ministering / people links
  createdAt: string;
  updatedAt: string;
}

export interface DayPlan {
  id: string;              // 'YYYY-MM-DD'
  userId: string;
  date: string;            // same as id
  eventIds: string[];      // quick lookup for that day

  // future spiritual features (not implemented yet)
  dailyFocus?: string;     // e.g. 'Who will I serve today?'
  reflection?: string;     // nightly journal entry

  createdAt: string;
  updatedAt: string;
}

// Navigation types
export type RootStackParamList = {
  Home: undefined;
  CalendarTab: undefined;
  People: undefined;
  Map: undefined;
  Sync: undefined;
};

export type CalendarStackParamList = {
  Calendar: undefined;
  EditEvent: {
    eventId?: string;
    dayId?: string;
    mode: 'create' | 'edit';
  };
};