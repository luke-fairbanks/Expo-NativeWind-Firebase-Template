import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useCalendarStore } from '@/state/useCalendarStore';
import { CalendarStackParamList, CalendarEvent } from '@/types';
import { THEME_COLORS } from '@/utils/colors';
import { formatDisplayDate } from '@/utils/date';
import DateStrip from '@/components/DateStrip';
import PaginatedDayView from '@/components/PaginatedDayView';
import FloatingAddButton from '@/components/FloatingAddButton';

type CalendarScreenNavigationProp = NativeStackNavigationProp<CalendarStackParamList, 'Calendar'>;

export default function CalendarScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<CalendarScreenNavigationProp>();
  const { selectedDate } = useCalendarStore();

  const handleAddEvent = () => {
    navigation.navigate('EditEvent', {
      dayId: selectedDate,
      mode: 'create',
    });
  };

  const handleEventPress = (event: CalendarEvent) => {
    navigation.navigate('EditEvent', {
      eventId: event.id,
      mode: 'edit',
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Top App Bar */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Ionicons name="menu-outline" size={24} color={THEME_COLORS.text} />
        </View>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>
            {formatDisplayDate(selectedDate)}
          </Text>
        </View>
        <View style={styles.headerRight}>
          <Ionicons
            name="search-outline"
            size={24}
            color={THEME_COLORS.text}
            style={styles.headerIcon}
          />
          <Ionicons
            name="filter-outline"
            size={24}
            color={THEME_COLORS.text}
          />
        </View>
      </View>

      {/* Horizontal Date Strip */}
      <DateStrip />

      {/* Swipeable Paginated Day View */}
      <PaginatedDayView onEventPress={handleEventPress} />

      {/* Floating Add Button */}
      <FloatingAddButton onPress={handleAddEvent} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME_COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: THEME_COLORS.border,
  },
  headerLeft: {
    width: 60,
    alignItems: 'flex-start',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerRight: {
    width: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: THEME_COLORS.text,
  },
  headerIcon: {
    marginRight: 12,
  },
});