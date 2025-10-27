import 'react-native-get-random-values';
import { useState, useEffect } from 'react';
import {
  collection,
  query,
  where,
  onSnapshot,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  arrayUnion,
  arrayRemove,
  Timestamp,
} from 'firebase/firestore';
import { v4 as uuidv4 } from 'uuid';
import { db, CURRENT_USER_ID } from './firebase';
import { CalendarEvent, DayPlan } from '../types';

/**
 * Hook to load events for a range of dates (more efficient for calendar paging)
 * @param dateRange - Array of date strings in 'YYYY-MM-DD' format
 */
export function useLoadEventsForDateRange(dateRange: string[]): {
  eventsByDay: Record<string, CalendarEvent[]>;
  loading: boolean;
  error?: string;
} {
  const [eventsByDay, setEventsByDay] = useState<Record<string, CalendarEvent[]>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | undefined>();

  useEffect(() => {
    if (dateRange.length === 0) {
      setLoading(false);
      return;
    }

    setError(undefined);

    // Sort date range to get min and max
    const sortedDates = [...dateRange].sort();
    const minDate = sortedDates[0];
    const maxDate = sortedDates[sortedDates.length - 1];

    // Listen to events for date range using >= and <=
    const eventsRef = collection(db, 'users', CURRENT_USER_ID, 'events');
    const q = query(
      eventsRef,
      where('dayId', '>=', minDate),
      where('dayId', '<=', maxDate)
    );

    const unsubscribe = onSnapshot(
      q,
      { includeMetadataChanges: true },
      (snapshot) => {
        // Group events by dayId
        const grouped: Record<string, CalendarEvent[]> = {};

        // Initialize all dates with empty arrays
        dateRange.forEach(date => {
          grouped[date] = [];
        });

        snapshot.forEach((docSnap) => {
          const event = docSnap.data() as CalendarEvent;
          if (!grouped[event.dayId]) {
            grouped[event.dayId] = [];
          }
          grouped[event.dayId].push(event);
        });

        // Sort events in each day
        Object.keys(grouped).forEach(dayId => {
          grouped[dayId].sort((a, b) => a.start.localeCompare(b.start));
        });

        setEventsByDay(grouped);
        setLoading(false);
      },
      (err) => {
        console.error('Error loading events:', err);
        setError(err.message);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [dateRange.join(',')]); // Re-run when date range changes

  return { eventsByDay, loading, error };
}

/**
 * Hook to load events for a specific date
 * Relies on Firestore's offline persistence - data is served from local cache when offline
 * @param dateString - Date in 'YYYY-MM-DD' format
 */
export function useLoadEventsForDate(dateString: string): {
  events: CalendarEvent[];
  loading: boolean;
  error?: string;
} {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | undefined>();

  useEffect(() => {
    setLoading(true);
    setError(undefined);

    // Ensure DayPlan exists for this date
    const dayPlanRef = doc(db, 'users', CURRENT_USER_ID, 'dayPlans', dateString);
    setDoc(
      dayPlanRef,
      {
        id: dateString,
        userId: CURRENT_USER_ID,
        date: dateString,
        eventIds: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    ).catch((err) => {
      console.error('Error creating DayPlan:', err);
    });

    // Listen to events for this date
    // Firestore automatically serves from local cache when offline
    const eventsRef = collection(db, 'users', CURRENT_USER_ID, 'events');
    const q = query(eventsRef, where('dayId', '==', dateString));

    const unsubscribe = onSnapshot(
      q,
      { includeMetadataChanges: true },
      (snapshot) => {
        // Firestore returns cached data first (fromCache: true), then server data
        // Only show loading on the very first render, not when switching between cached results
        if (!snapshot.metadata.fromCache || snapshot.docs.length > 0) {
          setLoading(false);
        }

        const loadedEvents: CalendarEvent[] = [];
        snapshot.forEach((docSnap) => {
          loadedEvents.push(docSnap.data() as CalendarEvent);
        });

        // Sort by start time
        loadedEvents.sort((a, b) => a.start.localeCompare(b.start));

        setEvents(loadedEvents);
      },
      (err) => {
        console.error('Error loading events:', err);
        setError(err.message);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [dateString]);

  return { events, loading, error };
}

/**
 * Create a new calendar event
 */
export async function createEvent(
  newEventData: Partial<CalendarEvent>
): Promise<void> {
  const eventId = uuidv4();
  const now = new Date().toISOString();

  const event: any = {
    id: eventId,
    userId: CURRENT_USER_ID,
    dayId: newEventData.dayId || '',
    title: newEventData.title || '',
    start: newEventData.start || '',
    end: newEventData.end || '',
    allDay: newEventData.allDay || false,
    category: newEventData.category || 'other',
    createdAt: now,
    updatedAt: now,
  };

  // Only add optional fields if they have values
  if (newEventData.description) {
    event.description = newEventData.description;
  }
  if (newEventData.contactIds && newEventData.contactIds.length > 0) {
    event.contactIds = newEventData.contactIds;
  }
  if (newEventData.repeatRuleId) {
    event.repeatRuleId = newEventData.repeatRuleId;
  }

  // Write event
  const eventRef = doc(db, 'users', CURRENT_USER_ID, 'events', eventId);
  await setDoc(eventRef, event);

  // Update DayPlan
  const dayPlanRef = doc(db, 'users', CURRENT_USER_ID, 'dayPlans', event.dayId);
  await updateDoc(dayPlanRef, {
    eventIds: arrayUnion(eventId),
    updatedAt: now,
  });
}

/**
 * Update an existing calendar event
 */
export async function updateEvent(
  eventId: string,
  partialUpdate: Partial<CalendarEvent>
): Promise<void> {
  const now = new Date().toISOString();
  const eventRef = doc(db, 'users', CURRENT_USER_ID, 'events', eventId);

  // If dayId changed, we need to update both old and new DayPlans
  // For now, we'll just update the event. Future enhancement can handle day changes.
  await updateDoc(eventRef, {
    ...partialUpdate,
    updatedAt: now,
  });
}

/**
 * Delete a calendar event
 */
export async function deleteEvent(eventId: string, dayId: string): Promise<void> {
  const eventRef = doc(db, 'users', CURRENT_USER_ID, 'events', eventId);
  await deleteDoc(eventRef);

  // Remove from DayPlan
  const dayPlanRef = doc(db, 'users', CURRENT_USER_ID, 'dayPlans', dayId);
  await updateDoc(dayPlanRef, {
    eventIds: arrayRemove(eventId),
    updatedAt: new Date().toISOString(),
  });
}
