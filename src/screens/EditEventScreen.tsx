import React, { useState, useEffect, useLayoutEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Switch,
  StyleSheet,
  Alert,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { createEvent, updateEvent, deleteEvent } from '../services/calendarApi';
import { CalendarEvent, EventCategory } from '../types';
import { CATEGORY_COLORS } from '../utils/colors';
import dayjs from 'dayjs';

interface EditEventScreenProps {
  navigation: any;
  route: any;
}

export default function EditEventScreen({ navigation, route }: EditEventScreenProps) {
  const { t } = useTranslation();
  const { mode, dayId, event, startTime: routeStartTime, endTime: routeEndTime } = route.params || {};

  const [title, setTitle] = useState(event?.title || '');
  const [description, setDescription] = useState(event?.description || '');
  const [startTime, setStartTime] = useState(
    event?.start ? dayjs(event.start).format('HH:mm') : (routeStartTime || '09:00')
  );
  const [endTime, setEndTime] = useState(
    event?.end ? dayjs(event.end).format('HH:mm') : (routeEndTime || '10:00')
  );
  const [allDay, setAllDay] = useState(event?.allDay || false);
  const [category, setCategory] = useState<EventCategory>(event?.category || 'other');

  // Add close button to header
  useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft: () => (
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerButton}>
          <Ionicons name="close" size={28} color="#333" />
        </TouchableOpacity>
      ),
      title: mode === 'create' ? t('calendar.addEvent') : t('calendar.editEvent'),
    });
  }, [navigation, mode, t]);

  const categories: EventCategory[] = [
    'spiritual',
    'school',
    'work',
    'service',
    'social',
    'health',
    'other',
  ];

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a title');
      return;
    }

    try {
      const eventDayId = event?.dayId || dayId;
      const dateStr = eventDayId; // 'YYYY-MM-DD'

      // Construct ISO datetime strings
      const startDateTime = allDay
        ? `${dateStr}T00:00:00`
        : `${dateStr}T${startTime}:00`;
      const endDateTime = allDay
        ? `${dateStr}T23:59:59`
        : `${dateStr}T${endTime}:00`;

      if (mode === 'create') {
        await createEvent({
          dayId: eventDayId,
          title: title.trim(),
          description: description.trim(),
          start: startDateTime,
          end: endDateTime,
          allDay,
          category,
        });
      } else {
        await updateEvent(event.id, {
          title: title.trim(),
          description: description.trim(),
          start: startDateTime,
          end: endDateTime,
          allDay,
          category,
        });
      }

      navigation.goBack();
    } catch (error) {
      console.error('Error saving event:', error);
      Alert.alert('Error', 'Failed to save event');
    }
  };

  const handleDelete = async () => {
    Alert.alert(
      t('calendar.delete'),
      'Are you sure you want to delete this event?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: t('calendar.delete'),
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteEvent(event.id, event.dayId);
              navigation.goBack();
            } catch (error) {
              console.error('Error deleting event:', error);
              Alert.alert('Error', 'Failed to delete event');
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        {/* Title */}
        <View style={styles.field}>
          <Text style={styles.label}>{t('calendar.title')}</Text>
          <TextInput
            style={styles.input}
            value={title}
            onChangeText={setTitle}
            placeholder={t('calendar.addEvent')}
            placeholderTextColor="#999"
          />
        </View>

        {/* Description */}
        <View style={styles.field}>
          <Text style={styles.label}>{t('calendar.description')}</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={description}
            onChangeText={setDescription}
            placeholder={t('calendar.description')}
            placeholderTextColor="#999"
            multiline
            numberOfLines={4}
          />
        </View>

        {/* All Day */}
        <View style={styles.field}>
          <View style={styles.switchRow}>
            <Text style={styles.label}>{t('calendar.allDay')}</Text>
            <Switch value={allDay} onValueChange={setAllDay} />
          </View>
        </View>

        {/* Times */}
        {!allDay && (
          <>
            <View style={styles.field}>
              <Text style={styles.label}>{t('calendar.startTime')}</Text>
              <TextInput
                style={styles.input}
                value={startTime}
                onChangeText={setStartTime}
                placeholder="09:00"
                placeholderTextColor="#999"
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>{t('calendar.endTime')}</Text>
              <TextInput
                style={styles.input}
                value={endTime}
                onChangeText={setEndTime}
                placeholder="10:00"
                placeholderTextColor="#999"
              />
            </View>
          </>
        )}

        {/* Category */}
        <View style={styles.field}>
          <Text style={styles.label}>{t('calendar.category')}</Text>
          <View style={styles.categoriesGrid}>
            {categories.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[
                  styles.categoryChip,
                  category === cat && styles.categoryChipSelected,
                  { borderColor: CATEGORY_COLORS[cat] },
                ]}
                onPress={() => setCategory(cat)}
              >
                <Text
                  style={[
                    styles.categoryText,
                    category === cat && { color: CATEGORY_COLORS[cat] },
                  ]}
                >
                  {t(`categories.${cat}`)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Buttons */}
        <View style={styles.buttons}>
          <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
            <Text style={styles.saveButtonText}>{t('calendar.save')}</Text>
          </TouchableOpacity>

          {mode === 'edit' && (
            <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
              <Text style={styles.deleteButtonText}>{t('calendar.delete')}</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  headerButton: {
    paddingHorizontal: 16,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  field: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#333',
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  categoryChip: {
    borderWidth: 2,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    marginBottom: 8,
  },
  categoryChipSelected: {
    backgroundColor: '#f0f0f0',
  },
  categoryText: {
    fontSize: 14,
    color: '#666',
  },
  buttons: {
    marginTop: 20,
    marginBottom: 40,
  },
  saveButton: {
    backgroundColor: '#6b4ca5',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginBottom: 12,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  deleteButton: {
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#a54c4c',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
  },
  deleteButtonText: {
    color: '#a54c4c',
    fontSize: 16,
    fontWeight: '600',
  },
});
