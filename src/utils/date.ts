import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';

// Extend dayjs with plugins
dayjs.extend(utc);
dayjs.extend(timezone);

/**
 * Format date string for display
 * @param dateString - 'YYYY-MM-DD'
 * @returns Formatted date like "Feb 28"
 */
export function formatDisplayDate(dateString: string): string {
  return dayjs(dateString).format('MMM D');
}

/**
 * Format full date with weekday
 * @param dateString - 'YYYY-MM-DD'
 * @returns Formatted date like "Friday, Feb 28"
 */
export function formatFullDate(dateString: string): string {
  return dayjs(dateString).format('dddd, MMM D');
}

/**
 * Get day of week short name
 * @param dateString - 'YYYY-MM-DD'
 * @returns Short day like "Sun", "Mon"
 */
export function getDayOfWeekShort(dateString: string): string {
  return dayjs(dateString).format('ddd');
}

/**
 * Get day number
 * @param dateString - 'YYYY-MM-DD'
 * @returns Day number like "28"
 */
export function getDayNumber(dateString: string): string {
  return dayjs(dateString).format('D');
}

/**
 * Get surrounding dates for the date strip
 * @param centerDate - 'YYYY-MM-DD'
 * @param daysBefore - Number of days before center
 * @param daysAfter - Number of days after center
 * @returns Array of date objects
 */
export function getSurroundingDates(
  centerDate: string,
  daysBefore = 14,
  daysAfter = 14
): Array<{ dateId: string; dowShort: string; dayNum: string }> {
  const dates = [];
  const center = dayjs(centerDate);

  for (let i = -daysBefore; i <= daysAfter; i++) {
    const date = center.add(i, 'day');
    dates.push({
      dateId: date.format('YYYY-MM-DD'),
      dowShort: date.format('ddd'),
      dayNum: date.format('D'),
    });
  }

  return dates;
}

/**
 * Add days to a date
 * @param dateString - 'YYYY-MM-DD'
 * @param n - Number of days to add
 * @returns New date string 'YYYY-MM-DD'
 */
export function addDays(dateString: string, n: number): string {
  return dayjs(dateString).add(n, 'day').format('YYYY-MM-DD');
}

/**
 * Subtract days from a date
 * @param dateString - 'YYYY-MM-DD'
 * @param n - Number of days to subtract
 * @returns New date string 'YYYY-MM-DD'
 */
export function subDays(dateString: string, n: number): string {
  return dayjs(dateString).subtract(n, 'day').format('YYYY-MM-DD');
}

/**
 * Format time from ISO datetime string
 * @param isoString - ISO datetime string
 * @returns Time like "7:30 AM"
 */
export function formatTime(isoString: string): string {
  return dayjs(isoString).format('h:mm A');
}

/**
 * Format time range
 * @param start - ISO datetime string
 * @param end - ISO datetime string
 * @returns Time range like "7:30 AM - 8:00 AM"
 */
export function formatTimeRange(start: string, end: string): string {
  return `${formatTime(start)} - ${formatTime(end)}`;
}

/**
 * Get hour from ISO datetime
 * @param isoString - ISO datetime string
 * @returns Hour number (0-23)
 */
export function getHour(isoString: string): number {
  return dayjs(isoString).hour();
}

/**
 * Check if date is today
 * @param dateString - 'YYYY-MM-DD'
 * @returns true if date is today
 */
export function isToday(dateString: string): boolean {
  return dateString === dayjs().format('YYYY-MM-DD');
}
