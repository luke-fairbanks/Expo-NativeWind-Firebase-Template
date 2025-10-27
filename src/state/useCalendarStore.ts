import { create } from 'zustand';
import dayjs from 'dayjs';
import i18n from '../localization/i18n';
import { CalendarEvent } from '../types';

interface CalendarStore {
  selectedDate: string; // 'YYYY-MM-DD'
  language: string; // 'en' | 'es' | 'pt'
  editingEventId: string | null; // ID of event currently being edited

  // Local-first event storage - this is the source of truth for rendering
  localEvents: Record<string, CalendarEvent[]>; // dayId -> events

  // Optimistic event positions - applied immediately before Firestore confirms
  optimisticPositions: Record<string, { start: string; end: string }>;

  setSelectedDate: (date: string) => void;
  goToNextDay: () => void;
  goToPrevDay: () => void;
  setLanguage: (lang: string) => void;
  setEditingEventId: (id: string | null) => void;

  // Local event management
  setLocalEvents: (dayId: string, events: CalendarEvent[]) => void;
  updateLocalEvent: (eventId: string, updates: Partial<CalendarEvent>) => void;

  // Optimistic position updates
  setOptimisticPosition: (eventId: string, start: string, end: string) => void;
  clearOptimisticPosition: (eventId: string) => void;
  clearAllOptimisticPositions: () => void;
}

export const useCalendarStore = create<CalendarStore>((set, get) => ({
  selectedDate: dayjs().format('YYYY-MM-DD'),
  language: 'en',
  editingEventId: null,
  localEvents: {},
  optimisticPositions: {},

  setSelectedDate: (date: string) => {
    set({ selectedDate: date });
  },

  goToNextDay: () => {
    const currentDate = get().selectedDate;
    const nextDate = dayjs(currentDate).add(1, 'day').format('YYYY-MM-DD');
    set({ selectedDate: nextDate });
  },

  goToPrevDay: () => {
    const currentDate = get().selectedDate;
    const prevDate = dayjs(currentDate).subtract(1, 'day').format('YYYY-MM-DD');
    set({ selectedDate: prevDate });
  },

  setLanguage: (lang: string) => {
    i18n.changeLanguage(lang);
    set({ language: lang });
  },

  setEditingEventId: (id: string | null) => {
    set({ editingEventId: id });
  },

  setLocalEvents: (dayId: string, events: CalendarEvent[]) => {
    set((state) => ({
      localEvents: {
        ...state.localEvents,
        [dayId]: events,
      },
    }));
  },

  updateLocalEvent: (eventId: string, updates: Partial<CalendarEvent>) => {
    set((state) => {
      const newLocalEvents = { ...state.localEvents };

      // Find the event across all days and update it
      Object.keys(newLocalEvents).forEach(dayId => {
        const dayEvents = newLocalEvents[dayId];
        const eventIndex = dayEvents.findIndex(e => e.id === eventId);

        if (eventIndex !== -1) {
          newLocalEvents[dayId] = [
            ...dayEvents.slice(0, eventIndex),
            { ...dayEvents[eventIndex], ...updates },
            ...dayEvents.slice(eventIndex + 1),
          ];
        }
      });

      return { localEvents: newLocalEvents };
    });
  },

  setOptimisticPosition: (eventId: string, start: string, end: string) => {
    set((state) => ({
      optimisticPositions: {
        ...state.optimisticPositions,
        [eventId]: { start, end },
      },
    }));
  },

  clearOptimisticPosition: (eventId: string) => {
    set((state) => {
      const newPositions = { ...state.optimisticPositions };
      delete newPositions[eventId];
      return { optimisticPositions: newPositions };
    });
  },

  clearAllOptimisticPositions: () => {
    set({ optimisticPositions: {} });
  },
}));
