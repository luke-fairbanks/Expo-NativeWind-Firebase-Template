import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  withTiming,
  useAnimatedStyle,
  runOnJS
} from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';
import { CalendarEvent } from '@/types';
import { CATEGORY_COLORS, THEME_COLORS } from '@/utils/colors';
import { formatTimeRange, createDateTimeString, extractTimeFromDateTime } from '@/utils/date';
import { updateEvent } from '@/services/calendarApi';

interface DraggableEventBlockProps {
  event: CalendarEvent;
  onPress?: () => void;
  onDragStart?: () => void;
  onDragEnd?: () => void;
}

const HOUR_HEIGHT = 60; // Height of each hour slot in pixels
const MINUTES_PER_HOUR = 60;
const PIXELS_PER_MINUTE = HOUR_HEIGHT / MINUTES_PER_HOUR;

export default function DraggableEventBlock({
  event,
  onPress,
  onDragStart,
  onDragEnd
}: DraggableEventBlockProps) {
  const { t } = useTranslation();
  const translateY = useSharedValue(0);
  const isDragging = useSharedValue(false);

  const updateEventTime = async (minutesMoved: number) => {
    try {
      // Calculate new start and end times
      const currentStartTime = extractTimeFromDateTime(event.start);
      const [hours, minutes] = currentStartTime.split(':').map(Number);
      const totalMinutes = hours * 60 + minutes + minutesMoved;

      // Ensure we don't go below 0 or above 24 hours
      const clampedMinutes = Math.max(0, Math.min(24 * 60 - 1, totalMinutes));
      const newHours = Math.floor(clampedMinutes / 60);
      const newMins = clampedMinutes % 60;

      const newStartTime = `${newHours.toString().padStart(2, '0')}:${newMins.toString().padStart(2, '0')}`;

      // Calculate duration to maintain event length
      const originalStart = new Date(event.start);
      const originalEnd = new Date(event.end);
      const durationMs = originalEnd.getTime() - originalStart.getTime();

      const newStart = createDateTimeString(event.dayId, newStartTime);
      const newEnd = new Date(new Date(newStart).getTime() + durationMs).toISOString();

      await updateEvent(event.id, {
        start: newStart,
        end: newEnd,
      });
    } catch (error) {
      console.error('Error updating event time:', error);
    }
  };

  // Drag gesture for rescheduling
  const dragGesture = Gesture.Pan()
    .onStart(() => {
      isDragging.value = true;
      if (onDragStart) {
        runOnJS(onDragStart)();
      }
    })
    .onChange((e) => {
      translateY.value = e.translationY;
    })
    .onEnd(() => {
      const minutesMoved = Math.round(translateY.value / PIXELS_PER_MINUTE);

      if (Math.abs(minutesMoved) >= 5) { // Only update if moved at least 5 minutes
        runOnJS(updateEventTime)(minutesMoved);
      }

      // Reset position
      translateY.value = withTiming(0);
      isDragging.value = false;
      if (onDragEnd) {
        runOnJS(onDragEnd)();
      }
    });

  // Tap gesture for editing
  const tapGesture = Gesture.Tap()
    .onEnd(() => {
      if (!isDragging.value && onPress) {
        runOnJS(onPress)();
      }
    });

  // Combine gestures
  const combinedGesture = Gesture.Simultaneous(dragGesture, tapGesture);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: translateY.value }],
      opacity: isDragging.value ? 0.8 : 1,
      zIndex: isDragging.value ? 1000 : 1,
    };
  });

  const categoryColor = CATEGORY_COLORS[event.category] || CATEGORY_COLORS.other;

  return (
    <GestureDetector gesture={combinedGesture}>
      <Animated.View style={[styles.container, { borderLeftColor: categoryColor }, animatedStyle]}>
        <View style={styles.content}>
          <Text style={styles.title} numberOfLines={1}>
            {event.title}
          </Text>
          <Text style={styles.time}>
            {event.allDay ? t('calendar.allDay') : formatTimeRange(event.start, event.end)}
          </Text>
          {event.description && (
            <Text style={styles.description} numberOfLines={2}>
              {event.description}
            </Text>
          )}
          <Text style={styles.category}>
            {t(`categories.${event.category}`)}
          </Text>
        </View>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: THEME_COLORS.surface,
    borderRadius: 8,
    borderLeftWidth: 4,
    marginVertical: 2,
    marginHorizontal: 16,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
    elevation: 3,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: THEME_COLORS.text,
    marginBottom: 4,
  },
  time: {
    fontSize: 14,
    color: THEME_COLORS.textSecondary,
    marginBottom: 4,
  },
  description: {
    fontSize: 14,
    color: THEME_COLORS.textSecondary,
    marginBottom: 4,
  },
  category: {
    fontSize: 12,
    color: THEME_COLORS.textSecondary,
    textTransform: 'uppercase',
    fontWeight: '500',
  },
});