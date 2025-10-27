import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { CalendarEvent } from '../types';
import { CATEGORY_COLORS } from '../utils/colors';
import { formatTimeRange } from '../utils/date';

interface EventBlockProps {
  event: CalendarEvent;
  onPress: () => void;
}

export default function EventBlock({ event, onPress }: EventBlockProps) {
  const translateY = useSharedValue(0);

  const gesture = Gesture.Pan()
    .onChange((e) => {
      translateY.value = e.translationY;
    })
    .onEnd(() => {
      // FUTURE: convert translateY.value to minutes moved and call updateEvent()
      // For now, just reset
      translateY.value = withTiming(0);
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const categoryColor = CATEGORY_COLORS[event.category] || CATEGORY_COLORS.other;

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View style={[styles.container, animatedStyle]}>
        <TouchableOpacity
          style={[styles.eventCard, { borderLeftColor: categoryColor }]}
          onPress={onPress}
          activeOpacity={0.7}
        >
          <Text style={styles.title} numberOfLines={2} ellipsizeMode="tail">
            {event.title}
          </Text>
          {!event.allDay && (
            <Text style={styles.time} numberOfLines={1}>
              {formatTimeRange(event.start, event.end)}
            </Text>
          )}
          {event.description && (
            <Text style={styles.description} numberOfLines={2} ellipsizeMode="tail">
              {event.description}
            </Text>
          )}
        </TouchableOpacity>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 4,
    flex: 1,
  },
  eventCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
    flex: 1,
    overflow: 'hidden',
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  time: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  description: {
    fontSize: 12,
    color: '#888',
  },
});
