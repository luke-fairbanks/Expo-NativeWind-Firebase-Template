import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import localizedFormat from 'dayjs/plugin/localizedFormat';

// Setup dayjs plugins
dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(localizedFormat);

export const formatDisplayDate = (dateString: string): string => {
  return dayjs(dateString).format('MMM D');
};

export const formatDisplayDateLong = (dateString: string): string => {
  return dayjs(dateString).format('MMMM D, YYYY');
};

export const formatTime = (dateTimeString: string): string => {
  return dayjs(dateTimeString).format('h:mm A');
};

export const formatTimeRange = (start: string, end: string): string => {
  const startTime = dayjs(start).format('h:mm A');
  const endTime = dayjs(end).format('h:mm A');
  return `${startTime} - ${endTime}`;
};

export const getDayOfWeekShort = (dateString: string): string => {
  return dayjs(dateString).format('ddd');
};

export const getDayNumber = (dateString: string): string => {
  return dayjs(dateString).format('D');
};

export const addDays = (dateString: string, days: number): string => {
  return dayjs(dateString).add(days, 'day').format('YYYY-MM-DD');
};

export const subDays = (dateString: string, days: number): string => {
  return dayjs(dateString).subtract(days, 'day').format('YYYY-MM-DD');
};

export const getTodayString = (): string => {
  return dayjs().format('YYYY-MM-DD');
};

export const getSurroundingDates = (
  centerDate: string,
  daysBefore: number = 14,
  daysAfter: number = 14
): Array<{ dateId: string; dowShort: string; dayNum: string }> => {
  const dates = [];
  const startDate = dayjs(centerDate).subtract(daysBefore, 'day');

  for (let i = 0; i <= daysBefore + daysAfter; i++) {
    const currentDate = startDate.add(i, 'day');
    dates.push({
      dateId: currentDate.format('YYYY-MM-DD'),
      dowShort: currentDate.format('ddd'),
      dayNum: currentDate.format('D'),
    });
  }

  return dates;
};

export const isToday = (dateString: string): boolean => {
  return dayjs(dateString).isSame(dayjs(), 'day');
};

export const isSameDay = (date1: string, date2: string): boolean => {
  return dayjs(date1).isSame(dayjs(date2), 'day');
};

export const createDateTimeString = (dateString: string, timeString: string): string => {
  // timeString format: "HH:mm" (24-hour format)
  const [hours, minutes] = timeString.split(':');
  return dayjs(dateString)
    .hour(parseInt(hours))
    .minute(parseInt(minutes))
    .second(0)
    .toISOString();
};

export const extractTimeFromDateTime = (dateTimeString: string): string => {
  // Returns time in "HH:mm" format (24-hour)
  return dayjs(dateTimeString).format('HH:mm');
};

export const getHourFromDateTime = (dateTimeString: string): number => {
  return dayjs(dateTimeString).hour();
};

export const sortEventsByStartTime = (events: any[]): any[] => {
  return events.sort((a, b) => dayjs(a.start).valueOf() - dayjs(b.start).valueOf());
};