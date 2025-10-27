import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useTranslation } from 'react-i18next';
import { useCalendarStore } from '@/state/useCalendarStore';
import { useLoadEventsForDate } from '@/services/calendarApi';
import { CalendarEvent } from '@/types';
import { THEME_COLORS } from '@/utils/colors';
import { getHourFromDateTime, sortEventsByStartTime } from '@/utils/date';
import DraggableEventBlock from './DraggableEventBlock';

interface DayTimelineProps {
  onEventPress: (event: CalendarEvent) => void;
  dateId?: string; // Optional override for the date to display
  enableSwipeGestures?: boolean; // Whether to enable swipe gestures
}

export default function DayTimeline({
  onEventPress,
  dateId,
  enableSwipeGestures = true
}: DayTimelineProps) {
  const { t } = useTranslation();
  const { selectedDate, goToNextDay, goToPrevDay } = useCalendarStore();

  // Use provided dateId or fall back to selectedDate
  const displayDate = dateId || selectedDate;
  const { events, loading, error } = useLoadEventsForDate(displayDate);

  // Swipe gesture for day navigation (only if enabled)
  const swipeGesture = Gesture.Pan()
    .enabled(enableSwipeGestures)
    .onEnd((event) => {
      if (!enableSwipeGestures) return;

      const { velocityX, translationX } = event;

      // Determine swipe direction and threshold
      const swipeThreshold = 50;
      const velocityThreshold = 500;

      if (Math.abs(translationX) > swipeThreshold || Math.abs(velocityX) > velocityThreshold) {
        if (translationX > 0 || velocityX > 0) {
          // Swipe right - go to previous day
          goToPrevDay();
        } else {
          // Swipe left - go to next day
          goToNextDay();
        }
      }
    });

  // Generate hours for the timeline (6 AM to 11 PM)
  const hours = Array.from({ length: 18 }, (_, i) => i + 6);

  // Group events by hour
  const eventsByHour = React.useMemo(() => {
    const grouped: { [hour: number]: CalendarEvent[] } = {};

    sortEventsByStartTime(events).forEach(event => {
      if (event.allDay) {
        // All-day events go in hour 6 (top of timeline)
        if (!grouped[6]) grouped[6] = [];
        grouped[6].push(event);
      } else {
        const hour = getHourFromDateTime(event.start);
        if (!grouped[hour]) grouped[hour] = [];
        grouped[hour].push(event);
      }
    });

    return grouped;
  }, [events]);

  const renderHourSlot = (hour: number) => {
    const hourEvents = eventsByHour[hour] || [];
    const timeLabel = hour === 0 ? '12 AM' :
                     hour < 12 ? `${hour} AM` :
                     hour === 12 ? '12 PM' :
                     `${hour - 12} PM`;

    return (
      <View key={hour} style={styles.hourSlot}>
        <View style={styles.timeLabel}>
          <Text style={styles.timeText}>{timeLabel}</Text>
        </View>
        <View style={styles.eventContainer}>
          {hourEvents.map(event => (
            <DraggableEventBlock
              key={event.id}
              event={event}
              onPress={() => onEventPress(event)}
            />
          ))}
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.loadingText}>{t('common.loading')}</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>{t('common.error')}: {error}</Text>
      </View>
    );
  }

  return (
    <GestureDetector gesture={swipeGesture}>
      <View style={styles.container}>
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {events.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>{t('calendar.noEvents')}</Text>
            </View>
          ) : (
            <View style={styles.timeline}>
              {hours.map(renderHourSlot)}
            </View>
          )}
        </ScrollView>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME_COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  timeline: {
    paddingBottom: 100, // Space for floating button
  },
  hourSlot: {
    flexDirection: 'row',
    minHeight: 60,
    borderBottomWidth: 1,
    borderBottomColor: THEME_COLORS.border,
  },
  timeLabel: {
    width: 60,
    paddingTop: 8,
    paddingRight: 8,
    alignItems: 'flex-end',
  },
  timeText: {
    fontSize: 12,
    color: THEME_COLORS.textSecondary,
    fontWeight: '500',
  },
  eventContainer: {
    flex: 1,
    paddingVertical: 4,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    fontSize: 16,
    color: THEME_COLORS.textSecondary,
  },
  errorText: {
    fontSize: 16,
    color: THEME_COLORS.error,
    textAlign: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: THEME_COLORS.textSecondary,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});