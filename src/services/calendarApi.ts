import { useState, useEffect } from 'react';
import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  orderBy,
  setDoc,
  getDoc,
  arrayUnion,
  arrayRemove
} from 'firebase/firestore';
import { v4 as uuidv4 } from 'uuid';
import { db, CURRENT_USER_ID } from './firebase';
import { CalendarEvent, DayPlan } from '@/types';

// Hook to load events for a specific date
export const useLoadEventsForDate = (dateString: string) => {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | undefined>();

  useEffect(() => {
    setLoading(true);
    setError(undefined);

    // Create or ensure DayPlan exists for this date
    const ensureDayPlan = async () => {
      const dayPlanRef = doc(db, 'users', CURRENT_USER_ID, 'dayPlans', dateString);
      const dayPlanSnap = await getDoc(dayPlanRef);

      if (!dayPlanSnap.exists()) {
        const newDayPlan: DayPlan = {
          id: dateString,
          userId: CURRENT_USER_ID,
          date: dateString,
          eventIds: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        await setDoc(dayPlanRef, newDayPlan);
      }
    };

    ensureDayPlan().catch(console.error);

    // Listen to events for this date
    const eventsRef = collection(db, 'users', CURRENT_USER_ID, 'events');
    const q = query(
      eventsRef,
      where('dayId', '==', dateString),
      orderBy('start', 'asc')
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const eventsData: CalendarEvent[] = [];
        snapshot.forEach((doc) => {
          eventsData.push({ id: doc.id, ...doc.data() } as CalendarEvent);
        });
        setEvents(eventsData);
        setLoading(false);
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
};

// Create a new event
export const createEvent = async (newEventData: Partial<CalendarEvent>): Promise<void> => {
  try {
    const eventId = uuidv4();
    const now = new Date().toISOString();

    const event: CalendarEvent = {
      id: eventId,
      userId: CURRENT_USER_ID,
      dayId: newEventData.dayId || '',
      title: newEventData.title || '',
      description: newEventData.description || '',
      start: newEventData.start || '',
      end: newEventData.end || '',
      allDay: newEventData.allDay || false,
      category: newEventData.category || 'other',
      createdAt: now,
      updatedAt: now,
      ...newEventData,
    };

    // Add event to Firestore
    const eventRef = doc(db, 'users', CURRENT_USER_ID, 'events', eventId);
    await setDoc(eventRef, event);

    // Update DayPlan to include this event
    const dayPlanRef = doc(db, 'users', CURRENT_USER_ID, 'dayPlans', event.dayId);
    await updateDoc(dayPlanRef, {
      eventIds: arrayUnion(eventId),
      updatedAt: now,
    });

  } catch (error) {
    console.error('Error creating event:', error);
    throw error;
  }
};

// Update an existing event
export const updateEvent = async (eventId: string, partialUpdate: Partial<CalendarEvent>): Promise<void> => {
  try {
    const eventRef = doc(db, 'users', CURRENT_USER_ID, 'events', eventId);
    const eventSnap = await getDoc(eventRef);

    if (!eventSnap.exists()) {
      throw new Error('Event not found');
    }

    const currentEvent = eventSnap.data() as CalendarEvent;
    const now = new Date().toISOString();

    // Check if dayId is changing (event moved to different day)
    const oldDayId = currentEvent.dayId;
    const newDayId = partialUpdate.dayId || oldDayId;

    // Update the event
    await updateDoc(eventRef, {
      ...partialUpdate,
      updatedAt: now,
    });

    // If day changed, update both old and new DayPlans
    if (oldDayId !== newDayId) {
      // Remove from old day
      const oldDayPlanRef = doc(db, 'users', CURRENT_USER_ID, 'dayPlans', oldDayId);
      await updateDoc(oldDayPlanRef, {
        eventIds: arrayRemove(eventId),
        updatedAt: now,
      });

      // Add to new day
      const newDayPlanRef = doc(db, 'users', CURRENT_USER_ID, 'dayPlans', newDayId);
      await updateDoc(newDayPlanRef, {
        eventIds: arrayUnion(eventId),
        updatedAt: now,
      });
    }

  } catch (error) {
    console.error('Error updating event:', error);
    throw error;
  }
};

// Delete an event
export const deleteEvent = async (eventId: string): Promise<void> => {
  try {
    const eventRef = doc(db, 'users', CURRENT_USER_ID, 'events', eventId);
    const eventSnap = await getDoc(eventRef);

    if (!eventSnap.exists()) {
      throw new Error('Event not found');
    }

    const event = eventSnap.data() as CalendarEvent;

    // Delete the event
    await deleteDoc(eventRef);

    // Remove from DayPlan
    const dayPlanRef = doc(db, 'users', CURRENT_USER_ID, 'dayPlans', event.dayId);
    await updateDoc(dayPlanRef, {
      eventIds: arrayRemove(eventId),
      updatedAt: new Date().toISOString(),
    });

  } catch (error) {
    console.error('Error deleting event:', error);
    throw error;
  }
};

// Get a single event by ID
export const getEventById = async (eventId: string): Promise<CalendarEvent | null> => {
  try {
    const eventRef = doc(db, 'users', CURRENT_USER_ID, 'events', eventId);
    const eventSnap = await getDoc(eventRef);

    if (eventSnap.exists()) {
      return { id: eventSnap.id, ...eventSnap.data() } as CalendarEvent;
    }

    return null;
  } catch (error) {
    console.error('Error getting event:', error);
    throw error;
  }
};