import React, { useRef, useEffect, useState, useMemo } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import PagerView from 'react-native-pager-view';
import { useCalendarStore } from '@/state/useCalendarStore';
import { addDays, subDays, getTodayString } from '@/utils/date';
import { CalendarEvent } from '@/types';
import EnhancedDayTimeline from './EnhancedDayTimeline';

const { width: screenWidth } = Dimensions.get('window');

interface PaginatedDayViewProps {
  onEventPress: (event: CalendarEvent) => void;
}

export default function PaginatedDayView({ onEventPress }: PaginatedDayViewProps) {
  const { selectedDate, setSelectedDate } = useCalendarStore();
  const pagerRef = useRef<PagerView>(null);
  const [isInternalUpdate, setIsInternalUpdate] = useState(false);

  // Create a stable center date (today) and generate dates around it
  const centerDate = getTodayString();
  const DAYS_AROUND = 30; // More days for better scrolling experience

  // Generate a stable array of dates centered around today
  const dates = useMemo(() => {
    const dateArray = [];
    for (let i = -DAYS_AROUND; i <= DAYS_AROUND; i++) {
      const date = addDays(centerDate, i);
      dateArray.push(date);
    }
    return dateArray;
  }, [centerDate]);

  // Find the index of the selected date in our stable array
  const selectedIndex = dates.findIndex(date => date === selectedDate);
  const centerIndex = DAYS_AROUND; // Index of today in the array

  // Handle page changes from user swiping
  const handlePageSelected = (event: any) => {
    const newIndex = event.nativeEvent.position;
    const newDate = dates[newIndex];

    if (newDate && newDate !== selectedDate) {
      setIsInternalUpdate(true);
      setSelectedDate(newDate);
      // Reset the flag after a short delay
      setTimeout(() => setIsInternalUpdate(false), 100);
    }
  };

  // Auto-scroll to selected date when it changes externally (e.g., from DateStrip)
  useEffect(() => {
    if (!isInternalUpdate && selectedIndex >= 0 && pagerRef.current) {
      pagerRef.current.setPage(selectedIndex);
    }
  }, [selectedDate, selectedIndex, isInternalUpdate]);

  const renderDayPage = (dateId: string, index: number) => {
    return (
      <View key={`${dateId}-${index}`} style={styles.page}>
        <EnhancedDayTimeline
          dateId={dateId}
          onEventPress={onEventPress}
          enableSwipeGestures={false} // Disable internal swipe since we're using PagerView
        />
      </View>
    );
  };

  return (
    <PagerView
      ref={pagerRef}
      style={styles.container}
      initialPage={selectedIndex >= 0 ? selectedIndex : centerIndex}
      onPageSelected={handlePageSelected}
      orientation="horizontal"
    >
      {dates.map((date, index) => renderDayPage(date, index))}
    </PagerView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  page: {
    flex: 1,
    width: screenWidth,
  },
});