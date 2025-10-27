import React, { useRef, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { useCalendarStore } from '../state/useCalendarStore';
import { getSurroundingDates, isToday } from '../utils/date';

export default function DateStrip() {
  const selectedDate = useCalendarStore((state) => state.selectedDate);
  const setSelectedDate = useCalendarStore((state) => state.setSelectedDate);
  const flatListRef = useRef<FlatList>(null);

  const dates = getSurroundingDates(selectedDate, 14, 14);
  const selectedIndex = dates.findIndex((d) => d.dateId === selectedDate);

  useEffect(() => {
    if (flatListRef.current && selectedIndex >= 0) {
      // Scroll to selected date
      flatListRef.current.scrollToIndex({
        index: selectedIndex,
        animated: true,
        viewPosition: 0.5,
      });
    }
  }, [selectedDate, selectedIndex]);

  const renderDateItem = ({ item }: { item: { dateId: string; dowShort: string; dayNum: string } }) => {
    const isSelected = item.dateId === selectedDate;
    const isTodayDate = isToday(item.dateId);

    return (
      <TouchableOpacity
        style={[
          styles.dateCell,
          isSelected && styles.dateCellSelected,
          isTodayDate && !isSelected && styles.dateCellToday,
        ]}
        onPress={() => setSelectedDate(item.dateId)}
      >
        <Text
          style={[
            styles.dayOfWeek,
            isSelected && styles.textSelected,
            isTodayDate && !isSelected && styles.textToday,
          ]}
        >
          {item.dowShort}
        </Text>
        <Text
          style={[
            styles.dayNumber,
            isSelected && styles.textSelected,
            isTodayDate && !isSelected && styles.textToday,
          ]}
        >
          {item.dayNum}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={dates}
        renderItem={renderDateItem}
        keyExtractor={(item) => item.dateId}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        onScrollToIndexFailed={() => {
          // Handle scroll failures gracefully
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    // height: 75,
    paddingVertical: 3,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  listContent: {
    paddingHorizontal: 8,
    height: '100%',
    alignItems: 'center',
    display: 'flex',
    flexDirection: 'row',
  },
  dateCell: {
    width: 50,
    height: 50,
    marginHorizontal: 3,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
  dateCellSelected: {
    backgroundColor: '#6b4ca5',
  },
  dateCellToday: {
    borderWidth: 2,
    borderColor: '#6b4ca5',
  },
  dayOfWeek: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  dayNumber: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  textSelected: {
    color: '#fff',
  },
  textToday: {
    color: '#6b4ca5',
    fontWeight: '700',
  },
});
