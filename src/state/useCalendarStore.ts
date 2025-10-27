import { create } from 'zustand';
import { getTodayString, addDays, subDays } from '@/utils/date';
import i18n from '@/localization/i18n';

interface CalendarState {
  selectedDate: string;
  language: string;
  setSelectedDate: (date: string) => void;
  goToNextDay: () => void;
  goToPrevDay: () => void;
  setLanguage: (lang: string) => void;
}

export const useCalendarStore = create<CalendarState>((set, get) => ({
  selectedDate: getTodayString(),
  language: 'en',

  setSelectedDate: (date: string) => {
    set({ selectedDate: date });
  },

  goToNextDay: () => {
    const { selectedDate } = get();
    const nextDay = addDays(selectedDate, 1);
    set({ selectedDate: nextDay });
  },

  goToPrevDay: () => {
    const { selectedDate } = get();
    const prevDay = subDays(selectedDate, 1);
    set({ selectedDate: prevDay });
  },

  setLanguage: (lang: string) => {
    set({ language: lang });
    i18n.changeLanguage(lang);
  },
}));