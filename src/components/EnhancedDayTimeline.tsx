import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useLoadEventsForDate } from '@/services/calendarApi';
import { CalendarEvent } from '@/types';
import { THEME_COLORS } from '@/utils/colors';
import { getHourFromDateTime, sortEventsByStartTime } from '@/utils/date';
import EnhancedEventBlock from './EnhancedEventBlock';

interface EnhancedDayTimelineProps {
  onEventPress: (event: CalendarEvent) => void;
  dateId?: string;
  enableSwipeGestures?: boolean;
}

const HOUR_HEIGHT = 80; // Increased height for better granularity
const QUARTER_HEIGHT = HOUR_HEIGHT / 4; // 15-minute intervals

export default function EnhancedDayTimeline({
  onEventPress,
  dateId,
  enableSwipeGestures = true
}: EnhancedDayTimelineProps) {
  const { t } = useTranslation();
  const { events, loading, error } = useLoadEventsForDate(dateId || '');
  const [dragIndicator, setDragIndicator] = useState<{ visible: boolean; y: number; time: string }>({
    visible: false,
    y: 0,
    time: ''
  });

  // Generate hours for the timeline (6 AM to 11 PM)
  const hours = Array.from({ length: 18 }, (_, i) => i + 6);

  // Calculate event positions and heights
  const getEventStyle = (event: CalendarEvent) => {
    const startDate = new Date(event.start);
    const endDate = new Date(event.end);

    if (event.allDay) {
      return {
        top: 0,
        height: 40,
        left: 60,
        right: 16,
        zIndex: 100,
      };
    }

    const startHour = startDate.getHours();
    const startMinutes = startDate.getMinutes();
    const endHour = endDate.getHours();
    const endMinutes = endDate.getMinutes();

    // Calculate position from 6 AM
    const startOffsetHours = startHour - 6;
    const endOffsetHours = endHour - 6;

    const startY = (startOffsetHours * HOUR_HEIGHT) + (startMinutes / 60 * HOUR_HEIGHT);
    const endY = (endOffsetHours * HOUR_HEIGHT) + (endMinutes / 60 * HOUR_HEIGHT);
    const height = Math.max(endY - startY, 20); // Minimum 20px height

    return {
      top: startY,
      height,
      left: 60,
      right: 16,
      zIndex: 10,
    };
  };

  // Handle drag indicator updates
  const handleDragUpdate = (y: number, visible: boolean) => {
    if (!visible) {
      setDragIndicator({ visible: false, y: 0, time: '' });
      return;
    }

    // Snap to 15-minute intervals
    const snappedY = Math.round(y / QUARTER_HEIGHT) * QUARTER_HEIGHT;

    // Calculate time from position
    const totalMinutes = (snappedY / HOUR_HEIGHT) * 60;
    const hours = Math.floor(totalMinutes / 60) + 6; // Add 6 for starting at 6 AM
    const minutes = totalMinutes % 60;

    // Clamp to valid time range
    const clampedHours = Math.max(6, Math.min(23, hours));
    const clampedMinutes = Math.max(0, Math.min(59, minutes));

    // Format time string
    let timeString = '';
    if (clampedMinutes === 0) {
      timeString = clampedHours === 12 ? '12 PM' :
                   clampedHours < 12 ? `${clampedHours} AM` :
                   `${clampedHours - 12} PM`;
    } else {
      const displayHour = clampedHours === 12 ? 12 : clampedHours > 12 ? clampedHours - 12 : clampedHours;
      const period = clampedHours < 12 ? 'AM' : 'PM';
      timeString = `${displayHour}:${clampedMinutes.toString().padStart(2, '0')} ${period}`;
    }

    setDragIndicator({
      visible: true,
      y: snappedY,
      time: timeString
    });
  };

  const renderHourLine = (hour: number) => {
    const timeLabel = hour === 0 ? '12 AM' :
                     hour < 12 ? `${hour} AM` :
                     hour === 12 ? '12 PM' :
                     `${hour - 12} PM`;

    return (
      <View key={hour} style={styles.hourLine}>
        <View style={styles.timeLabel}>
          <Text style={styles.timeText}>{timeLabel}</Text>
        </View>
        <View style={styles.hourDivider} />

        {/* Quarter hour markers */}
        <View style={[styles.quarterMarker, { top: QUARTER_HEIGHT }]} />
        <View style={[styles.quarterMarker, { top: QUARTER_HEIGHT * 2 }]} />
        <View style={[styles.quarterMarker, { top: QUARTER_HEIGHT * 3 }]} />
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
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.timeline}>
          {/* Hour lines and markers */}
          {hours.map(renderHourLine)}

          {/* Events overlay */}
          <View style={styles.eventsContainer}>
            {events.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>{t('calendar.noEvents')}</Text>
              </View>
            ) : (
              sortEventsByStartTime(events).map(event => {
                const eventStyle = getEventStyle(event);
                return (
                  <EnhancedEventBlock
                    key={event.id}
                    event={event}
                    style={eventStyle}
                    onPress={() => onEventPress(event)}
                    onDragUpdate={handleDragUpdate}
                    quarterHeight={QUARTER_HEIGHT}
                  />
                );
              })
            )}
          </View>

          {/* Drag indicator */}
          {dragIndicator.visible && (
            <View style={[styles.dragIndicator, { top: dragIndicator.y }]}>
              <View style={styles.dragIndicatorLine} />
              <View style={styles.dragIndicatorLabel}>
                <Text style={styles.dragIndicatorText}>{dragIndicator.time}</Text>
              </View>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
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
    position: 'relative',
    paddingBottom: 100, // Space for floating button
  },
  hourLine: {
    height: HOUR_HEIGHT,
    flexDirection: 'row',
    position: 'relative',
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
  hourDivider: {
    flex: 1,
    height: 1,
    backgroundColor: THEME_COLORS.border,
    marginTop: 8,
  },
  quarterMarker: {
    position: 'absolute',
    left: 50,
    right: 0,
    height: 1,
    backgroundColor: THEME_COLORS.border,
    opacity: 0.3,
  },
  eventsContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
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
  dragIndicator: {
    position: 'absolute',
    left: 60,
    right: 16,
    height: 2,
    zIndex: 1000,
  },
  dragIndicatorLine: {
    height: 2,
    backgroundColor: THEME_COLORS.primary,
    borderRadius: 1,
  },
  dragIndicatorLabel: {
    position: 'absolute',
    right: 0,
    top: -12,
    backgroundColor: THEME_COLORS.primary,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  dragIndicatorText: {
    color: THEME_COLORS.background,
    fontSize: 12,
    fontWeight: '600',
  },
});