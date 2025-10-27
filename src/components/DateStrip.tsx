import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Dimensions } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useCalendarStore } from '@/state/useCalendarStore';
import { getSurroundingDates, isToday, isSameDay } from '@/utils/date';
import { THEME_COLORS } from '@/utils/colors';

const { width: screenWidth } = Dimensions.get('window');
const ITEM_WIDTH = 60;
const ITEMS_VISIBLE = Math.floor(screenWidth / ITEM_WIDTH);

interface DateItem {
  dateId: string;
  dowShort: string;
  dayNum: string;
}

export default function DateStrip() {
  const { t } = useTranslation();
  const { selectedDate, setSelectedDate } = useCalendarStore();
  const flatListRef = useRef<FlatList>(null);

  // Get surrounding dates (14 days before and after)
  const dates = getSurroundingDates(selectedDate, 14, 14);

  // Find the index of the selected date
  const selectedIndex = dates.findIndex(date => date.dateId === selectedDate);

  // Auto-scroll to selected date when it changes
  useEffect(() => {
    if (selectedIndex >= 0 && flatListRef.current) {
      const offset = Math.max(0, (selectedIndex - Math.floor(ITEMS_VISIBLE / 2)) * ITEM_WIDTH);
      flatListRef.current.scrollToOffset({ offset, animated: true });
    }
  }, [selectedIndex]);

  const renderDateItem = ({ item }: { item: DateItem }) => {
    const isSelected = isSameDay(item.dateId, selectedDate);
    const isTodayDate = isToday(item.dateId);

    return (
      <TouchableOpacity
        style={[
          styles.dateItem,
          isSelected && styles.selectedDateItem,
          isTodayDate && !isSelected && styles.todayDateItem,
        ]}
        onPress={() => setSelectedDate(item.dateId)}
      >
        <Text
          style={[
            styles.dayOfWeek,
            isSelected && styles.selectedText,
            isTodayDate && !isSelected && styles.todayText,
          ]}
        >
          {item.dowShort}
        </Text>
        <Text
          style={[
            styles.dayNumber,
            isSelected && styles.selectedText,
            isTodayDate && !isSelected && styles.todayText,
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
        contentContainerStyle={styles.listContainer}
        getItemLayout={(data, index) => ({
          length: ITEM_WIDTH,
          offset: ITEM_WIDTH * index,
          index,
        })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: THEME_COLORS.background,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: THEME_COLORS.border,
  },
  listContainer: {
    paddingHorizontal: 10,
  },
  dateItem: {
    width: ITEM_WIDTH,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    marginHorizontal: 2,
    borderRadius: 8,
  },
  selectedDateItem: {
    backgroundColor: THEME_COLORS.primary,
  },
  todayDateItem: {
    backgroundColor: THEME_COLORS.accent,
  },
  dayOfWeek: {
    fontSize: 12,
    color: THEME_COLORS.textSecondary,
    marginBottom: 2,
    fontWeight: '500',
  },
  dayNumber: {
    fontSize: 16,
    color: THEME_COLORS.text,
    fontWeight: 'bold',
  },
  selectedText: {
    color: THEME_COLORS.background,
  },
  todayText: {
    color: THEME_COLORS.background,
  },
});