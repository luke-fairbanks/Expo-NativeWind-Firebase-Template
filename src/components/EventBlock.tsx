import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useSharedValue, withTiming } from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';
import { CalendarEvent } from '@/types';
import { CATEGORY_COLORS, THEME_COLORS } from '@/utils/colors';
import { formatTimeRange } from '@/utils/date';

interface EventBlockProps {
  event: CalendarEvent;
  onPress?: () => void;
}

export default function EventBlock({ event, onPress }: EventBlockProps) {
  const { t } = useTranslation();
  const translateY = useSharedValue(0);

  // Scaffold drag gesture for future drag-to-reschedule functionality
  const gesture = Gesture.Pan()
    .onChange((e) => {
      translateY.value = e.translationY;
    })
    .onEnd(() => {
      // FUTURE: convert translateY.value to minutes moved and call updateEvent()
      // For now, just reset the position
      translateY.value = withTiming(0);
    });

  const categoryColor = CATEGORY_COLORS[event.category] || CATEGORY_COLORS.other;

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View style={[styles.container, { borderLeftColor: categoryColor }]}>
        <TouchableOpacity onPress={onPress} style={styles.touchable}>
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
        </TouchableOpacity>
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
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
    elevation: 3,
  },
  touchable: {
    padding: 12,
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