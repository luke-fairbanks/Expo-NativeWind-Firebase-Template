import React, { useRef, useState, useCallback, useMemo, useEffect } from 'react';
import { View, ScrollView, Text, StyleSheet, TouchableOpacity, Dimensions, FlatList, Alert } from 'react-native';
import { useCalendarStore } from '../state/useCalendarStore';
import { useLoadEventsForDateRange, updateEvent, deleteEvent } from '../services/calendarApi';
import { CalendarEvent } from '../types';
import EventBlock from './EventBlock';
import EditableEventBlock from './EditableEventBlock';
import { useTranslation } from 'react-i18next';
import { getHour } from '../utils/date';
import { addDays, subDays } from '../utils/date';
import dayjs from 'dayjs';
import { HOUR_HEIGHT } from '@/utils/timelineMath';
import Animated, { useSharedValue, useAnimatedStyle } from 'react-native-reanimated';
import { CATEGORY_COLORS } from '../utils/colors';


const SCREEN_WIDTH = Dimensions.get('window').width;

interface DayTimelineProps {
  onEventPress: (event: CalendarEvent) => void;
  onCreateEvent: (startHour: number) => void;
  viewMode?: 'timeline' | 'list';
}

export default function DayTimeline({ onEventPress, onCreateEvent, viewMode = 'timeline' }: DayTimelineProps) {
  const selectedDate = useCalendarStore((state) => state.selectedDate);
  const setSelectedDate = useCalendarStore((state) => state.setSelectedDate);
  const editingEventId = useCalendarStore((state) => state.editingEventId);
  const setEditingEventId = useCalendarStore((state) => state.setEditingEventId);
  // No longer needed - local state is source of truth
  // const optimisticPositions = useCalendarStore((state) => state.optimisticPositions);
  // const clearOptimisticPosition = useCalendarStore((state) => state.clearOptimisticPosition);
  const localEvents = useCalendarStore((state) => state.localEvents);
  const setLocalEvents = useCalendarStore((state) => state.setLocalEvents);
  const updateLocalEvent = useCalendarStore((state) => state.updateLocalEvent);
  const flatListRef = useRef<FlatList>(null);

  // Remove local state - using Zustand now
  // const [pendingLayoutOverrides, setPendingLayoutOverrides] = useState<Record<string, { start: string; end: string }>>({});

  // Track the base date for days array - only update when jumping far
  const [baseDate, setBaseDate] = useState(selectedDate);

  // Create array of days from a stable base
  const days = useMemo(() => {
    const daysBefore = 50;
    const daysAfter = 50;
    const result = [];
    for (let i = -daysBefore; i <= daysAfter; i++) {
      if (i < 0) {
        result.push(subDays(baseDate, Math.abs(i)));
      } else if (i === 0) {
        result.push(baseDate);
      } else {
        result.push(addDays(baseDate, i));
      }
    }
    return result;
  }, [baseDate]);

  const currentIndex = days.findIndex((d) => d === selectedDate);

  // Load events for ALL visible days in the array (wide range for smooth scrolling)
  // Use a stable subset that covers the entire scrollable area
  const loadRange = useMemo(() => {
    // Load events for ±10 days from the base, this won't change on every swipe
    const result = [];
    for (let i = -10; i <= 10; i++) {
      if (i < 0) {
        result.push(subDays(baseDate, Math.abs(i)));
      } else if (i === 0) {
        result.push(baseDate);
      } else {
        result.push(addDays(baseDate, i));
      }
    }
    return result;
  }, [baseDate]);

  const { eventsByDay } = useLoadEventsForDateRange(loadRange);

  // Sync Firestore data to Zustand (Firestore is just for persistence, Zustand is source of truth)
  useEffect(() => {
    Object.keys(eventsByDay).forEach(dayId => {
      setLocalEvents(dayId, eventsByDay[dayId]);
    });
  }, [eventsByDay, setLocalEvents]);

  useEffect(() => {
    // Check if we need to update the base (if user jumped far from base)
    const daysDiff = Math.abs(dayjs(selectedDate).diff(dayjs(baseDate), 'day'));
    if (daysDiff > 40) {
      setBaseDate(selectedDate);
    }
  }, [selectedDate, baseDate]);

  // Handlers for editable events
  const handleUpdateTime = async (eventId: string, newStart: string, newEnd: string) => {
    try {
      console.log('[UPDATE TIME] Updating local event immediately:', { eventId, newStart, newEnd });
      // Update local Zustand state. This will trigger the re-render that
      // moves the event container to its new `top` position.
      updateLocalEvent(eventId, { start: newStart, end: newEnd });

      // Update Firestore in background (just for persistence)
      console.log('[UPDATE TIME] Syncing to Firestore in background...');
      await updateEvent(eventId, {
        start: newStart,
        end: newEnd,
      });
      console.log('[UPDATE TIME] Firestore sync complete');
    } catch (error) {
      console.error('Error updating event time:', error);
      Alert.alert('Error', 'Failed to update event time. Please try again.');
    }
  };

  // No longer needed - optimistic positions handled in Zustand by EditableEventBlock
  // const handleCommitDrop = useCallback((eventId: string, snappedMinutes: number) => { ... }, []);

  const handleDelete = async (eventId: string, dayId: string) => {
    try {
      await deleteEvent(eventId, dayId);
      // No need to clear optimistic position - local state will update via Firestore sync
    } catch (error) {
      console.error('Error deleting event:', error);
    }
  };

  useEffect(() => {
    // Scroll to selected day when it changes
    if (flatListRef.current && currentIndex >= 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToIndex({
          index: currentIndex,
          animated: false
        });
      }, 100);
    }
  }, [selectedDate, currentIndex]);

  // No longer needed - local state is source of truth
  // useEffect(() => { ... clear optimistic positions ... }, [eventsByDay]);

  const handleMomentumScrollEnd = (event: any) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / SCREEN_WIDTH);

    if (index >= 0 && index < days.length && days[index] !== selectedDate) {
      setSelectedDate(days[index]);
    }
  };

  const renderDayTimeline = ({ item: dayId }: { item: string }) => {
    return (
      <DayContent
        dayId={dayId}
        events={localEvents[dayId] || []}
        onEventPress={onEventPress}
        onCreateEvent={onCreateEvent}
        viewMode={viewMode}
        handleUpdateTime={handleUpdateTime}
        handleDelete={handleDelete}
        editingEventId={editingEventId}
        setEditingEventId={setEditingEventId}
      />
    );
  };

  return (
    <FlatList
      ref={flatListRef}
      data={days}
      renderItem={renderDayTimeline}
      keyExtractor={(item) => item}
      horizontal
      pagingEnabled
      showsHorizontalScrollIndicator={false}
      onMomentumScrollEnd={handleMomentumScrollEnd}
      getItemLayout={(data, index) => ({
        length: SCREEN_WIDTH,
        offset: SCREEN_WIDTH * index,
        index,
      })}
      initialScrollIndex={currentIndex}
      onScrollToIndexFailed={() => {
        // Handle scroll failures gracefully
      }}
      windowSize={5}
      maxToRenderPerBatch={3}
      initialNumToRender={3}
      removeClippedSubviews={false}
    />
  );
}

// Separate component for each day's content
interface DayContentProps {
  dayId: string;
  events: CalendarEvent[];
  onEventPress: (event: CalendarEvent) => void;
  onCreateEvent: (startHour: number) => void;
  viewMode: 'timeline' | 'list';
  handleUpdateTime: (eventId: string, newStart: string, newEnd: string) => Promise<void>;
  handleDelete: (eventId: string, dayId: string) => Promise<void>;
  editingEventId: string | null;
  setEditingEventId: (id: string | null) => void;
}

const DayContent = React.memo(({
  dayId,
  events,
  onEventPress,
  onCreateEvent,
  viewMode,
  handleUpdateTime,
  handleDelete,
  editingEventId,
  setEditingEventId,
}: DayContentProps) => {
  const { t } = useTranslation();
  // No longer needed - local state is source of truth
  // const optimisticPositions = useCalendarStore((state) => state.optimisticPositions);

  const hours = Array.from({ length: 18 }, (_, i) => i + 6);

  // Detect overlapping events and calculate column layout
  const calculateEventLayout = (events: CalendarEvent[]) => {
    if (events.length === 0) return [];

    type PositionedEvent = CalendarEvent & {
      top: number;
      bottom: number;
      height: number;
      column: number;
      totalColumns: number;
    };

    const positioned: PositionedEvent[] = events.map(event => {
      // Use event times directly from local state - no optimistic overrides needed
      const effectiveStart = event.start;
      const effectiveEnd = event.end;

      const startHour = getHour(effectiveStart);
      const startMinute = dayjs(effectiveStart).minute();
      const endHour = getHour(effectiveEnd);
      const endMinute = dayjs(effectiveEnd).minute();

      const startOffset = (startHour - 6) * HOUR_HEIGHT + (startMinute / 60) * HOUR_HEIGHT;
      const duration = (endHour - startHour) * HOUR_HEIGHT + ((endMinute - startMinute) / 60) * HOUR_HEIGHT;
      const endOffset = startOffset + Math.max(duration, 30);

      return {
        ...event,
        // Event times are already from local state - use them for positioning
        top: startOffset,
        bottom: endOffset,
        height: Math.max(duration, 30),
        column: 0,
        totalColumns: 1,
      };
    });

    // Sort by start time, then by duration (longer events first)
    positioned.sort((a, b) => {
      if (a.top !== b.top) return a.top - b.top;
      return (b.bottom - b.top) - (a.bottom - a.top);
    });

    // Group overlapping events
    const groups: PositionedEvent[][] = [];

    for (const event of positioned) {
      let placed = false;

      // Try to add to existing group
      for (const group of groups) {
        const overlaps = group.some(e =>
          !(event.top >= e.bottom || event.bottom <= e.top)
        );

        if (overlaps) {
          group.push(event);
          placed = true;
          break;
        }
      }

      if (!placed) {
        groups.push([event]);
      }
    }

    // Assign columns within each group
    for (const group of groups) {
      if (group.length === 1) {
        group[0].column = 0;
        group[0].totalColumns = 1;
        continue;
      }

      // Sort group by start time
      group.sort((a, b) => a.top - b.top);

      // Track which columns are occupied at each time
      const columns: Array<number> = []; // stores the end time of each column

      for (const event of group) {
        // Find first available column
        let column = 0;
        for (let i = 0; i < columns.length; i++) {
          if (columns[i] <= event.top) {
            column = i;
            break;
          }
          column = i + 1;
        }

        event.column = column;
        columns[column] = event.bottom;
      }

      // Set total columns for the group
      const maxColumns = Math.max(...group.map(e => e.column)) + 1;
      for (const event of group) {
        event.totalColumns = maxColumns;
      }
    }

    return positioned;
  };

  const positionedEvents = calculateEventLayout(events);

  const handleHourPress = (hour: number) => {
    // If an event is being edited, exit edit mode instead of creating new event
    if (editingEventId) {
      setEditingEventId(null);
      return;
    }
    onCreateEvent(hour);
  };

  // List view
  if (viewMode === 'list') {
    return (
      <ScrollView
      showsVerticalScrollIndicator={false}
      style={[styles.container, { width: SCREEN_WIDTH }]} contentContainerStyle={styles.content}>
        {events.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>{t('calendar.noEvents')}</Text>
          </View>
        ) : (
          <View style={styles.eventsContainer}>
            {events.map((event) => (
              <EventBlock
                key={event.id}
                event={event}
                onPress={() => onEventPress(event)}
              />
            ))}
          </View>
        )}
      </ScrollView>
    );
  }

  // Timeline view
  return (
    <ScrollView
    showsVerticalScrollIndicator={false}
    style={[styles.container, { width: SCREEN_WIDTH }]}>
      <View style={styles.timelineContainer}>
        {hours.map((hour) => (
          <TouchableOpacity
            key={hour}
            style={styles.hourRow}
            onPress={() => handleHourPress(hour)}
            activeOpacity={0.7}
          >
            <View style={styles.timeLabel}>
              <Text style={styles.timeLabelText}>
                {dayjs().hour(hour).format('h A')}
              </Text>
            </View>
            <View style={styles.hourLine} />
          </TouchableOpacity>
        ))}

        {/* Positioned events */}
        <View style={styles.eventsLayer}>
          {positionedEvents.map((event) => {
            const widthPercent = 100 / event.totalColumns;
            const leftPercent = widthPercent * event.column;
            const isEventEditing = editingEventId === event.id;

            return (
              <React.Fragment key={event.id}>
                {/* Ghost element - shows current position with opacity when editing */}
                {isEventEditing && (
                  <View
                    style={[
                      styles.positionedEvent,
                      {
                        top: event.top,
                        height: event.height,
                        left: `${leftPercent}%`,
                        width: `${widthPercent}%`,
                        paddingRight: event.column < event.totalColumns - 1 ? 2 : 0,
                        opacity: 0.3,
                        zIndex: 1,
                      },
                    ]}
                  >
                    <View style={[styles.ghostEventCard, { borderLeftColor: CATEGORY_COLORS[event.category] || CATEGORY_COLORS.other }]}>
                      <Text style={styles.ghostTitle} numberOfLines={2} ellipsizeMode="tail">
                        {event.title}
                      </Text>
                    </View>
                  </View>
                )}
                
                {/* Active editing element - uses SAME position as ghost (updated from Zustand) */}
                <View
                  style={[
                    styles.positionedEvent,
                    {
                      top: event.top,
                      height: event.height,
                      left: isEventEditing ? 0 : `${leftPercent}%`,
                      width: isEventEditing ? '100%' : `${widthPercent}%`,
                      paddingRight: event.column < event.totalColumns - 1 && !isEventEditing ? 2 : 0,
                      zIndex: isEventEditing ? 1000 : 1,
                    },
                  ]}
                >
                  <EditableEventBlock
                    event={event}
                    onPress={() => onEventPress(event)}
                    onUpdateTime={handleUpdateTime}
                    onDelete={(eventId) => handleDelete(eventId, dayId)}
                  />
                </View>
              </React.Fragment>
            );
          })}
        </View>
      </View>
    </ScrollView>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    padding: 16,
    minHeight: '100%',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
  },
  eventsContainer: {
    paddingBottom: 20,
  },
  // Timeline view styles
  timelineContainer: {
    position: 'relative',
    paddingBottom: 20,
  },
  hourRow: {
    height: HOUR_HEIGHT,
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  timeLabel: {
    width: 70,
    paddingTop: 8,
    paddingLeft: 12,
  },
  timeLabelText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  hourLine: {
    flex: 1,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  eventsLayer: {
    position: 'absolute',
    top: 0,
    left: 70,
    right: 0,
    bottom: 0,
  },
  positionedEvent: {
    position: 'absolute',
    paddingHorizontal: 2,
  },
  ghostEventCard: {
    backgroundColor: '#e0e0e0',
    borderRadius: 8,
    padding: 12,
    borderLeftWidth: 4,
    flex: 1,
    overflow: 'hidden',
  },
  ghostTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
});
