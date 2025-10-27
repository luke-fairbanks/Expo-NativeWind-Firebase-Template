import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useCalendarStore } from '../state/useCalendarStore';
import { formatFullDate } from '../utils/date';
import DateStrip from '../components/DateStrip';
import DayTimeline from '../components/DayTimeline';
import FloatingAddButton from '../components/FloatingAddButton';
import { CalendarEvent } from '../types';
import dayjs from 'dayjs';

interface CalendarScreenProps {
  navigation: any;
}

export default function CalendarScreen({ navigation }: CalendarScreenProps) {
  const { t } = useTranslation();
  const selectedDate = useCalendarStore((state) => state.selectedDate);
  const [viewMode, setViewMode] = useState<'timeline' | 'list'>('timeline');

  const handleAddEvent = (startHour?: number) => {
    const startTime = startHour !== undefined
      ? dayjs(selectedDate).hour(startHour).minute(0).format('HH:mm')
      : '09:00';
    const endTime = startHour !== undefined
      ? dayjs(selectedDate).hour(startHour).minute(0).add(1, 'hour').format('HH:mm')
      : '10:00';

    navigation.navigate('EditEvent', {
      mode: 'create',
      dayId: selectedDate,
      startTime,
      endTime,
    });
  };

  const handleEventPress = (event: CalendarEvent) => {
    navigation.navigate('EditEvent', {
      mode: 'edit',
      eventId: event.id,
      event,
    });
  };

  const toggleViewMode = () => {
    setViewMode(viewMode === 'timeline' ? 'list' : 'timeline');
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <Ionicons name="menu" size={28} color="#333" />
        <Text style={styles.dateTitle}>{formatFullDate(selectedDate)}</Text>
        <View style={styles.topBarIcons}>
          <TouchableOpacity onPress={toggleViewMode} style={styles.iconButton}>
            <Ionicons
              name={viewMode === 'timeline' ? 'list' : 'time'}
              size={24}
              color="#333"
            />
          </TouchableOpacity>
          <Ionicons name="search" size={24} color="#333" style={styles.icon} />
          <Ionicons name="filter" size={24} color="#333" style={styles.icon} />
        </View>
      </View>

      {/* Date Strip */}
      <DateStrip />

      {/* Timeline */}
      <DayTimeline
        onEventPress={handleEventPress}
        onCreateEvent={handleAddEvent}
        viewMode={viewMode}
      />

      {/* Floating Add Button */}
      <FloatingAddButton onPress={() => handleAddEvent()} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  dateTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  topBarIcons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconButton: {
    marginLeft: 16,
  },
  icon: {
    marginLeft: 16,
  },
});
