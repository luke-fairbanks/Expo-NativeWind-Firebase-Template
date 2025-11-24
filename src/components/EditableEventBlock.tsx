import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
  runOnUI,
  withDelay,
  withSequence,
} from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { CalendarEvent } from '../types';
import { CATEGORY_COLORS } from '../utils/colors';
import { formatTimeRange } from '../utils/date';
import { useCalendarStore } from '../state/useCalendarStore';
import dayjs from 'dayjs';
import { minutesToPixels, pixelsToMinutes, snapMinutes } from '@/utils/timelineMath';
import { HOUR_HEIGHT, SNAP_INTERVAL } from '@/utils/timelineMath';

interface EditableEventBlockProps {
  event: CalendarEvent;
  onPress: () => void;
  onUpdateTime: (eventId: string, newStart: string, newEnd: string) => void;
  onDelete: (eventId: string) => void;
}

export default function EditableEventBlock({
  event,
  onPress,
  onUpdateTime,
  onDelete,
}: EditableEventBlockProps) {
  const editingEventId = useCalendarStore((state) => state.editingEventId);
  const setEditingEventId = useCalendarStore((state) => state.setEditingEventId);
  const updateLocalEvent = useCalendarStore((state) => state.updateLocalEvent);
  const isEditing = editingEventId === event.id;

  // Refs to track event times independently of props (for gesture calculations)
  const startTimeRef = useRef(event.start);
  const endTimeRef = useRef(event.end);

  // Ref to track Firestore update timeout (for debouncing)
  const firestoreUpdateTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Animation values - dragOffsetY for smooth UI thread dragging, resize handles, and action bar
  const dragOffsetY = useSharedValue(0);
  const topHandleY = useSharedValue(0);
  const bottomHandleY = useSharedValue(0);
  const isGestureActive = useSharedValue(false);
  const isDraggingOrResizing = useSharedValue(false);
  const isAwaitingSync = useSharedValue(false);
  const actionBarOpacity = useSharedValue(isEditing ? 1 : 0);
  const actionBarScale = useSharedValue(isEditing ? 1 : 0.8);

  // Update refs when event times change from external updates
  useEffect(() => {
    console.log('[EFFECT - TIME CHANGE] New times:', event.start, event.end);
    startTimeRef.current = event.start;
    endTimeRef.current = event.end;
    console.log('[EFFECT - STATE SYNC] Clearing offsets and flags for', event.id);
    runOnUI(() => {
      'worklet';
      dragOffsetY.value = 0;
      topHandleY.value = 0;
      bottomHandleY.value = 0;
      isDraggingOrResizing.value = false;
      isAwaitingSync.value = false;
    })();
  }, [event.start, event.end]);


  // Animate action bar in/out based on editing state
  useEffect(() => {
    if (isEditing) {
      actionBarOpacity.value = withTiming(1, { duration: 200 });
      actionBarScale.value = withSpring(1, { damping: 15, stiffness: 200 });
    } else {
      actionBarOpacity.value = withTiming(0, { duration: 150 });
      actionBarScale.value = withTiming(0.8, { duration: 150 });
    }
  }, [isEditing]);

  // Helper functions to reset resize handle transforms
  const resetTopHandleY = () => {
    'worklet';
    topHandleY.value = 0;
    isDraggingOrResizing.value = false;
    isAwaitingSync.value = false;
  };

  const resetBottomHandleY = () => {
    'worklet';
    bottomHandleY.value = 0;
    isDraggingOrResizing.value = false;
    isAwaitingSync.value = false;
  };

  // Helper function to zero drag offset (worklet)
  const resetDragOffsetY = () => {
    'worklet';
    dragOffsetY.value = 0;
    isDraggingOrResizing.value = false;
    isAwaitingSync.value = false;
  };

  // Helper functions for time calculations (called from JS thread via runOnJS)
  const handleDragEnd = (snappedMinutes: number) => {
    try {
      // Always use event times from props (which come from Zustand local state)
      const baseStartTime = event.start;
      const baseEndTime = event.end;

      const originalStart = dayjs(baseStartTime).hour() * 60 + dayjs(baseStartTime).minute();
      const originalEnd = dayjs(baseEndTime).hour() * 60 + dayjs(baseEndTime).minute();

      const newStart = originalStart + snappedMinutes;
      const newEnd = originalEnd + snappedMinutes;

      const newStartTime = calculateNewTime(baseStartTime, newStart);
      const newEndTime = calculateNewTime(baseEndTime, newEnd);

      console.log('[DRAG END JS] Calculated new times:', { newStartTime, newEndTime });

      const hasChanged = newStartTime !== baseStartTime || newEndTime !== baseEndTime;
      if (!hasChanged) {
        runOnUI(() => {
          'worklet';
          dragOffsetY.value = 0;
          isAwaitingSync.value = false;
        })();
        return;
      }

      // Keep transform active until updated times propagate through local state
      runOnUI(() => {
        'worklet';
        isAwaitingSync.value = true;
      })();

      // Debounce Firestore update - only update after 500ms of no dragging
      console.log('[DRAG END JS] Scheduling Firestore update (debounced 500ms)...');
      firestoreUpdateTimeoutRef.current = setTimeout(() => {
        console.log('[DRAG END JS] Now updating Firestore...');
        onUpdateTime(event.id, newStartTime, newEndTime);
        firestoreUpdateTimeoutRef.current = null;
      }, 500);
    } catch (error) {
      console.error('Error moving event:', error);
      console.error('Error details:', JSON.stringify(error));
      console.error('Error stack:', error instanceof Error ? error.stack : 'No stack');
    }
  };

  const handleTopHandleEnd = (snappedMinutes: number) => {
    try {
      const originalStart = dayjs(startTimeRef.current).hour() * 60 + dayjs(startTimeRef.current).minute();
      const originalEnd = dayjs(endTimeRef.current).hour() * 60 + dayjs(endTimeRef.current).minute();

      const newStart = originalStart + snappedMinutes;

      console.log('Resizing start:', {
        snappedMinutes,
        originalStart,
        originalEnd,
        newStart,
        willUpdate: newStart < originalEnd - 15
      });

      // Don't allow start time to go past end time
      if (newStart < originalEnd - 15) {
        if (newStart === originalStart) {
          runOnUI(resetTopHandleY)();
          return;
        }
        const newStartTime = calculateNewTime(startTimeRef.current, newStart);
        console.log('New start time:', newStartTime);
        runOnUI(() => {
          'worklet';
          isAwaitingSync.value = true;
        })();
        onUpdateTime(event.id, newStartTime, endTimeRef.current);
      } else {
        // Reset immediately if validation failed
        runOnUI(resetTopHandleY)();
      }
    } catch (error) {
      console.error('Error resizing start time:', error);
      console.error('Error details:', JSON.stringify(error));
      console.error('Error stack:', error instanceof Error ? error.stack : 'No stack');
      runOnUI(resetTopHandleY)();
    }
  };

  const handleBottomHandleEnd = (snappedMinutes: number) => {
    try {
      const originalStart = dayjs(startTimeRef.current).hour() * 60 + dayjs(startTimeRef.current).minute();
      const originalEnd = dayjs(endTimeRef.current).hour() * 60 + dayjs(endTimeRef.current).minute();

      const newEnd = originalEnd + snappedMinutes;

      console.log('Resizing end:', {
        snappedMinutes,
        originalStart,
        originalEnd,
        newEnd,
        willUpdate: newEnd > originalStart + 15
      });

      // Don't allow end time to go before start time
      if (newEnd > originalStart + 15) {
        if (newEnd === originalEnd) {
          runOnUI(resetBottomHandleY)();
          return;
        }
        const newEndTime = calculateNewTime(endTimeRef.current, newEnd);
        console.log('New end time:', newEndTime);
        runOnUI(() => {
          'worklet';
          isAwaitingSync.value = true;
        })();
        onUpdateTime(event.id, startTimeRef.current, newEndTime);
      } else {
        // Reset immediately if validation failed
        runOnUI(resetBottomHandleY)();
      }
    } catch (error) {
      console.error('Error resizing end time:', error);
      console.error('Error details:', JSON.stringify(error));
      console.error('Error stack:', error instanceof Error ? error.stack : 'No stack');
      runOnUI(resetBottomHandleY)();
    }
  };

  // Convert minutes to time string (preserves timezone from original event)
  const calculateNewTime = (referenceTime: string, absoluteMinutesFromMidnight: number) => {
    const clamped = Math.max(0, Math.min(1439, absoluteMinutesFromMidnight));
    const hours = Math.floor(clamped / 60);
    const mins  = clamped % 60;

    const ref = dayjs(referenceTime);
    return ref.hour(hours).minute(mins).second(0).millisecond(0).format();
  };


  // Long press to enter edit mode
  const longPressGesture = Gesture.LongPress()
    .minDuration(500)
    .onEnd(() => {
      'worklet';
      runOnJS(setEditingEventId)(event.id);
    });

  // Drag to move entire event
  const dragGesture = Gesture.Pan()
    .enabled(isEditing)
    .manualActivation(true)
    .onTouchesDown((e, manager) => {
      'worklet';
      manager.activate();
    })
    .onBegin(() => {
      'worklet';
      isGestureActive.value = true;
      isDraggingOrResizing.value = true;
      actionBarOpacity.value = withTiming(0, { duration: 150 });
      actionBarScale.value = withTiming(0.8, { duration: 150 });
    })
    .onUpdate((e) => {
      'worklet';
      // Apply drag offset directly - stays on UI thread for smooth animation
      dragOffsetY.value = e.translationY;
    })
    .onEnd((e) => {
      'worklet';
      const finalTY = e.translationY;
      const deltaMinutes = pixelsToMinutes(finalTY);
      const snappedMinutes = snapMinutes(deltaMinutes);
      const snappedPixels = minutesToPixels(snappedMinutes);

      console.log('[DRAG END] finalTY:', finalTY, 'snappedMinutes:', snappedMinutes);

      dragOffsetY.value = snappedPixels;
      isDraggingOrResizing.value = false;
      isAwaitingSync.value = true;
      runOnJS(handleDragEnd)(snappedMinutes);
    })
    .onFinalize(() => {
      'worklet';
      isGestureActive.value = false;
    });

  // Top handle: resize start time
  const topHandleGesture = Gesture.Pan()
    .manualActivation(true)
    .onTouchesDown((e, manager) => {
      'worklet';
      manager.activate();
    })
    .onBegin(() => {
      'worklet';
      isGestureActive.value = true;
      isDraggingOrResizing.value = true;
      actionBarOpacity.value = withTiming(0, { duration: 150 });
      actionBarScale.value = withTiming(0.8, { duration: 150 });
    })
    .onUpdate((e) => {
      'worklet';
      topHandleY.value = e.translationY;
    })
    .onEnd((e) => {
      'worklet';
      const deltaMinutes = pixelsToMinutes(e.translationY);
      const snappedMinutes = snapMinutes(deltaMinutes);
      const snappedPixels = minutesToPixels(snappedMinutes);

      topHandleY.value = snappedPixels;
      isDraggingOrResizing.value = false;
      isAwaitingSync.value = true;
      runOnJS(handleTopHandleEnd)(snappedMinutes);
    })
    .onFinalize(() => {
      'worklet';
      isGestureActive.value = false;
    });

  // Bottom handle: resize end time
  const bottomHandleGesture = Gesture.Pan()
    .manualActivation(true)
    .onTouchesDown((e, manager) => {
      'worklet';
      manager.activate();
    })
    .onBegin(() => {
      'worklet';
      isGestureActive.value = true;
      isDraggingOrResizing.value = true;
      actionBarOpacity.value = withTiming(0, { duration: 150 });
      actionBarScale.value = withTiming(0.8, { duration: 150 });
    })
    .onUpdate((e) => {
      'worklet';
      bottomHandleY.value = e.translationY;
    })
    .onEnd((e) => {
      'worklet';
      const deltaMinutes = pixelsToMinutes(e.translationY);
      const snappedMinutes = snapMinutes(deltaMinutes);
      const snappedPixels = minutesToPixels(snappedMinutes);

      bottomHandleY.value = snappedPixels;
      isDraggingOrResizing.value = false;
      isAwaitingSync.value = true;
      runOnJS(handleBottomHandleEnd)(snappedMinutes);
    })
    .onFinalize(() => {
      'worklet';
      isGestureActive.value = false;
    });

  const composedGesture = Gesture.Simultaneous(longPressGesture, dragGesture);

  // Animated style for drag offset - keep transforms while actively editing or waiting for state sync
  const animatedStyle = useAnimatedStyle(() => {
    if (isDraggingOrResizing.value || isAwaitingSync.value) {
      return {
        transform: [{ translateY: dragOffsetY.value }],
      };
    }
    return {};
  });

  const topHandleStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: topHandleY.value }],
  }));

  const bottomHandleStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: bottomHandleY.value }],
  }));

  const actionBarStyle = useAnimatedStyle(() => ({
    opacity: actionBarOpacity.value,
    transform: [{ scale: actionBarScale.value }],
  }));

  const categoryColor = CATEGORY_COLORS[event.category] || CATEGORY_COLORS.other;

  const handleAction = (action: 'edit' | 'delete') => {
    switch (action) {
      case 'edit':
        onPress();
        setEditingEventId(null);
        break;
      case 'delete':
        Alert.alert(
          'Delete Event',
          'Are you sure you want to delete this event?',
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Delete',
              style: 'destructive',
              onPress: () => {
                onDelete(event.id);
                setEditingEventId(null);
              }
            },
          ]
        );
        break;
    }
  };

  // Handle tap outside to exit editing mode
  const handleTapOutside = () => {
    if (isEditing) {
      setEditingEventId(null);
    } else {
      onPress();
    }
  };

  return (
    <>
      <GestureDetector gesture={composedGesture}>
        <Animated.View style={[styles.container, animatedStyle]}>
          {/* Top resize handle */}
          {isEditing && (
            <GestureDetector gesture={topHandleGesture}>
              <Animated.View style={[styles.resizeHandle, styles.topHandle, topHandleStyle]}>
                <View style={styles.handleBar} />
              </Animated.View>
            </GestureDetector>
          )}

          <TouchableOpacity
            style={[
              styles.eventCard,
              { borderLeftColor: categoryColor },
              isEditing && styles.editingCard
            ]}
            onPress={handleTapOutside}
            activeOpacity={0.7}
          >
            {isEditing && (
              <View style={styles.editingIndicator}>
                <Ionicons name="move" size={16} color="#6b4ca5" />
              </View>
            )}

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

          {/* Bottom resize handle */}
          {isEditing && (
            <GestureDetector gesture={bottomHandleGesture}>
              <Animated.View style={[styles.resizeHandle, styles.bottomHandle, bottomHandleStyle]}>
                <View style={styles.handleBar} />
              </Animated.View>
            </GestureDetector>
          )}

          {/* Floating Action Bar with Glass Effect */}
          {isEditing && (
            <Animated.View style={[styles.actionBarContainer, actionBarStyle]} pointerEvents={isEditing ? 'auto' : 'none'}>
              <BlurView intensity={80} tint="light" style={styles.actionBar}>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleAction('edit')}
                  activeOpacity={0.7}
                >
                  <Ionicons name="pencil" size={20} color="#007AFF" />
                  <Text style={styles.actionButtonText}>Edit</Text>
                </TouchableOpacity>

                <View style={styles.actionDivider} />

                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleAction('delete')}
                  activeOpacity={0.7}
                >
                  <Ionicons name="trash" size={20} color="#FF3B30" />
                  <Text style={[styles.actionButtonText, styles.destructiveText]}>Delete</Text>
                </TouchableOpacity>
              </BlurView>
            </Animated.View>
          )}
        </Animated.View>
      </GestureDetector>
    </>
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
  editingCard: {
    borderWidth: 2,
    borderColor: '#6b4ca5',
    backgroundColor: '#f9f7fc',
  },
  editingIndicator: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 4,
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
  resizeHandle: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  topHandle: {
    top: -10,
  },
  bottomHandle: {
    bottom: -10,
  },
  handleBar: {
    width: 40,
    height: 4,
    backgroundColor: '#6b4ca5',
    borderRadius: 2,
  },
  actionBarContainer: {
    position: 'absolute',
    bottom: -48,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 1000,
  },
  actionBar: {
    flexDirection: 'row',
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 8,
  },
  actionButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#007AFF',
  },
  destructiveText: {
    color: '#FF3B30',
  },
  actionDivider: {
    width: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
  },
});
