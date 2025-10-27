import React, { useEffect } from 'react';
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

interface EnhancedEventBlockProps {
  event: CalendarEvent;
  style: {
    top: number;
    height: number;
    left: number;
    right: number;
    zIndex: number;
  };
  onPress?: () => void;
  onDragUpdate?: (y: number, visible: boolean) => void;
  quarterHeight: number; // Height of 15-minute intervals
}

export default function EnhancedEventBlock({
  event,
  style,
  onPress,
  onDragUpdate,
  quarterHeight
}: EnhancedEventBlockProps) {
  const { t } = useTranslation();
  const translateY = useSharedValue(0);
  const isDragging = useSharedValue(false);
  const startY = useSharedValue(0);

  // Reset translateY when the event position changes (from Firebase update)
  useEffect(() => {
    if (!isDragging.value) {
      translateY.value = 0;
    }
  }, [style.top]);

  const updateEventTime = async (quartersMoved: number) => {
    try {
      // Calculate new start time based on 15-minute intervals
      const currentStartTime = extractTimeFromDateTime(event.start);
      const [hours, minutes] = currentStartTime.split(':').map(Number);
      const totalMinutes = hours * 60 + minutes + (quartersMoved * 15);

      // Ensure we don't go below 6 AM or above 11 PM
      const clampedMinutes = Math.max(6 * 60, Math.min(23 * 60, totalMinutes));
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

  // Drag gesture for rescheduling with 15-minute snapping
  const dragGesture = Gesture.Pan()
    .onStart((e) => {
      isDragging.value = true;
      startY.value = e.absoluteY;
      if (onDragUpdate) {
        runOnJS(onDragUpdate)(style.top, true);
      }
    })
    .onChange((e) => {
      translateY.value = e.translationY;
      if (onDragUpdate) {
        const newY = style.top + e.translationY;
        runOnJS(onDragUpdate)(newY, true);
      }
    })
    .onEnd(() => {
      const quartersMoved = Math.round(translateY.value / quarterHeight);

      if (Math.abs(quartersMoved) >= 1) { // Only update if moved at least one 15-minute interval
        // Don't reset translateY immediately - let Firebase update handle the repositioning
        runOnJS(updateEventTime)(quartersMoved);
      } else {
        // Only reset if we're not updating (no significant movement)
        translateY.value = withTiming(0);
      }

      // Always reset dragging state and hide indicator
      isDragging.value = false;
      if (onDragUpdate) {
        runOnJS(onDragUpdate)(0, false);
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
      zIndex: isDragging.value ? 1000 : style.zIndex,
    };
  });

  const categoryColor = CATEGORY_COLORS[event.category] || CATEGORY_COLORS.other;

  const containerStyle = {
    position: 'absolute' as const,
    top: style.top,
    left: style.left,
    right: style.right,
    height: style.height,
    zIndex: style.zIndex,
  };

  return (
    <GestureDetector gesture={combinedGesture}>
      <Animated.View style={[containerStyle, animatedStyle]}>
        <View style={[styles.container, { borderLeftColor: categoryColor, minHeight: style.height }]}>
          <View style={styles.content}>
            <Text style={styles.title} numberOfLines={1}>
              {event.title}
            </Text>
            <Text style={styles.time}>
              {event.allDay ? t('calendar.allDay') : formatTimeRange(event.start, event.end)}
            </Text>
            {event.description && style.height > 40 && (
              <Text style={styles.description} numberOfLines={2}>
                {event.description}
              </Text>
            )}
            {style.height > 60 && (
              <Text style={styles.category}>
                {t(`categories.${event.category}`)}
              </Text>
            )}
          </View>
        </View>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME_COLORS.surface,
    borderRadius: 6,
    borderLeftWidth: 4,
    marginHorizontal: 2,
    padding: 8,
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
    justifyContent: 'flex-start',
  },
  title: {
    fontSize: 14,
    fontWeight: 'bold',
    color: THEME_COLORS.text,
    marginBottom: 2,
  },
  time: {
    fontSize: 12,
    color: THEME_COLORS.textSecondary,
    marginBottom: 2,
  },
  description: {
    fontSize: 11,
    color: THEME_COLORS.textSecondary,
    marginBottom: 2,
  },
  category: {
    fontSize: 10,
    color: THEME_COLORS.textSecondary,
    textTransform: 'uppercase',
    fontWeight: '500',
  },
});