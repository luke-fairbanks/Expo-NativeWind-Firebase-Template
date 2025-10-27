import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Switch,
  Alert,
  ScrollView,
  ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { Picker } from '@react-native-picker/picker';
import { CalendarStackParamList, CalendarEvent, EventCategory } from '@/types';
import { THEME_COLORS, CATEGORY_COLORS } from '@/utils/colors';
import { createEvent, updateEvent, deleteEvent, getEventById } from '@/services/calendarApi';
import { createDateTimeString, extractTimeFromDateTime } from '@/utils/date';

type EditEventScreenNavigationProp = NativeStackNavigationProp<CalendarStackParamList, 'EditEvent'>;
type EditEventScreenRouteProp = RouteProp<CalendarStackParamList, 'EditEvent'>;

export default function EditEventScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<EditEventScreenNavigationProp>();
  const route = useRoute<EditEventScreenRouteProp>();

  const { eventId, dayId, mode } = route.params;
  const isEditing = mode === 'edit';

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [allDay, setAllDay] = useState(false);
  const [category, setCategory] = useState<EventCategory>('other');
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(isEditing);

  // Load existing event data if editing
  useEffect(() => {
    if (isEditing && eventId) {
      loadEventData();
    }
  }, [isEditing, eventId]);

  const loadEventData = async () => {
    try {
      setInitialLoading(true);
      const event = await getEventById(eventId!);
      if (event) {
        setTitle(event.title);
        setDescription(event.description || '');
        setStartTime(extractTimeFromDateTime(event.start));
        setEndTime(extractTimeFromDateTime(event.end));
        setAllDay(event.allDay || false);
        setCategory(event.category);
      }
    } catch (error) {
      console.error('Error loading event:', error);
      Alert.alert(t('common.error'), 'Failed to load event data');
    } finally {
      setInitialLoading(false);
    }
  };

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert(t('common.error'), 'Please enter a title');
      return;
    }

    try {
      setLoading(true);

      const eventData: Partial<CalendarEvent> = {
        title: title.trim(),
        description: description.trim(),
        allDay,
        category,
        dayId: dayId || new Date().toISOString().split('T')[0],
      };

      if (!allDay) {
        eventData.start = createDateTimeString(eventData.dayId!, startTime);
        eventData.end = createDateTimeString(eventData.dayId!, endTime);
      } else {
        // For all-day events, set start to beginning of day and end to end of day
        eventData.start = createDateTimeString(eventData.dayId!, '00:00');
        eventData.end = createDateTimeString(eventData.dayId!, '23:59');
      }

      if (isEditing && eventId) {
        await updateEvent(eventId, eventData);
      } else {
        await createEvent(eventData);
      }

      navigation.goBack();
    } catch (error) {
      console.error('Error saving event:', error);
      Alert.alert(t('common.error'), 'Failed to save event');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!isEditing || !eventId) return;

    Alert.alert(
      t('calendar.delete'),
      'Are you sure you want to delete this event?',
      [
        { text: t('calendar.cancel'), style: 'cancel' },
        {
          text: t('calendar.delete'),
          style: 'destructive',
          onPress: async () => {
            try {
              setLoading(true);
              await deleteEvent(eventId);
              navigation.goBack();
            } catch (error) {
              console.error('Error deleting event:', error);
              Alert.alert(t('common.error'), 'Failed to delete event');
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const categories: EventCategory[] = ['spiritual', 'school', 'work', 'service', 'social', 'health', 'other'];

  if (initialLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={THEME_COLORS.primary} />
          <Text style={styles.loadingText}>{t('common.loading')}</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} keyboardShouldPersistTaps="handled">
        <View style={styles.form}>
          {/* Title */}
          <View style={styles.field}>
            <Text style={styles.label}>{t('calendar.title')}</Text>
            <TextInput
              style={styles.textInput}
              value={title}
              onChangeText={setTitle}
              placeholder={t('calendar.addEvent')}
              placeholderTextColor={THEME_COLORS.textSecondary}
            />
          </View>

          {/* Description */}
          <View style={styles.field}>
            <Text style={styles.label}>{t('calendar.description')}</Text>
            <TextInput
              style={[styles.textInput, styles.multilineInput]}
              value={description}
              onChangeText={setDescription}
              placeholder={t('calendar.description')}
              placeholderTextColor={THEME_COLORS.textSecondary}
              multiline
              numberOfLines={3}
            />
          </View>

          {/* All Day Toggle */}
          <View style={styles.field}>
            <View style={styles.switchRow}>
              <Text style={styles.label}>{t('calendar.allDay')}</Text>
              <Switch
                value={allDay}
                onValueChange={setAllDay}
                trackColor={{ false: THEME_COLORS.border, true: THEME_COLORS.primary }}
                thumbColor={allDay ? THEME_COLORS.background : THEME_COLORS.textSecondary}
              />
            </View>
          </View>

          {/* Time Fields (only show if not all day) */}
          {!allDay && (
            <>
              <View style={styles.field}>
                <Text style={styles.label}>{t('calendar.startTime')}</Text>
                <TextInput
                  style={styles.textInput}
                  value={startTime}
                  onChangeText={setStartTime}
                  placeholder="09:00"
                  placeholderTextColor={THEME_COLORS.textSecondary}
                />
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>{t('calendar.endTime')}</Text>
                <TextInput
                  style={styles.textInput}
                  value={endTime}
                  onChangeText={setEndTime}
                  placeholder="10:00"
                  placeholderTextColor={THEME_COLORS.textSecondary}
                />
              </View>
            </>
          )}

          {/* Category */}
          <View style={styles.field}>
            <Text style={styles.label}>{t('calendar.category')}</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={category}
                onValueChange={setCategory}
                style={styles.picker}
              >
                {categories.map(cat => (
                  <Picker.Item
                    key={cat}
                    label={t(`categories.${cat}`)}
                    value={cat}
                    color={THEME_COLORS.text}
                  />
                ))}
              </Picker>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.button, styles.saveButton]}
          onPress={handleSave}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={THEME_COLORS.background} />
          ) : (
            <Text style={styles.saveButtonText}>{t('calendar.save')}</Text>
          )}
        </TouchableOpacity>

        {isEditing && (
          <TouchableOpacity
            style={[styles.button, styles.deleteButton]}
            onPress={handleDelete}
            disabled={loading}
          >
            <Text style={styles.deleteButtonText}>{t('calendar.delete')}</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME_COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    color: THEME_COLORS.textSecondary,
  },
  scrollView: {
    flex: 1,
  },
  form: {
    padding: 16,
  },
  field: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: THEME_COLORS.text,
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: THEME_COLORS.border,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: THEME_COLORS.text,
    backgroundColor: THEME_COLORS.background,
  },
  multilineInput: {
    height: 80,
    textAlignVertical: 'top',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: THEME_COLORS.border,
    borderRadius: 8,
    backgroundColor: THEME_COLORS.background,
  },
  picker: {
    height: 50,
  },
  buttonContainer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: THEME_COLORS.border,
  },
  button: {
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginBottom: 12,
  },
  saveButton: {
    backgroundColor: THEME_COLORS.primary,
  },
  saveButtonText: {
    color: THEME_COLORS.background,
    fontSize: 16,
    fontWeight: '600',
  },
  deleteButton: {
    backgroundColor: THEME_COLORS.error,
  },
  deleteButtonText: {
    color: THEME_COLORS.background,
    fontSize: 16,
    fontWeight: '600',
  },
});