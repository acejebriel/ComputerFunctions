import React, { useEffect, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { CalendarOption } from '../calendar';
import { Todo } from '../types';

type Props = {
  visible: boolean;
  initialTodo?: Todo;
  calendars: CalendarOption[];
  defaultCalendarId?: string;
  onClose: () => void;
  onSave: (data: {
    title: string;
    notes?: string;
    dueDate?: Date;
    calendarId?: string;
  }) => void;
};

export default function TodoFormModal({
  visible,
  initialTodo,
  calendars,
  defaultCalendarId,
  onClose,
  onSave,
}: Props) {
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [hasDueDate, setHasDueDate] = useState(false);
  const [dueDate, setDueDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [calendarId, setCalendarId] = useState<string | undefined>(defaultCalendarId);

  useEffect(() => {
    if (visible) {
      setTitle(initialTodo?.title ?? '');
      setNotes(initialTodo?.notes ?? '');
      setHasDueDate(!!initialTodo?.dueDate);
      setDueDate(initialTodo?.dueDate ? new Date(initialTodo.dueDate) : new Date());
      setCalendarId(initialTodo?.calendarId ?? defaultCalendarId);
    }
  }, [visible, initialTodo, defaultCalendarId]);

  const handleSave = () => {
    if (!title.trim()) return;
    onSave({
      title: title.trim(),
      notes: notes.trim() || undefined,
      dueDate: hasDueDate ? dueDate : undefined,
      calendarId: hasDueDate ? calendarId : undefined,
    });
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Text style={styles.heading}>{initialTodo ? 'Edit To-Do' : 'New To-Do'}</Text>

        <Text style={styles.label}>Title</Text>
        <TextInput
          style={styles.input}
          value={title}
          onChangeText={setTitle}
          placeholder="What needs to be done?"
          autoFocus
        />

        <Text style={styles.label}>Notes</Text>
        <TextInput
          style={[styles.input, styles.notesInput]}
          value={notes}
          onChangeText={setNotes}
          placeholder="Optional details"
          multiline
        />

        <View style={styles.switchRow}>
          <Text style={styles.label}>Add to calendar / set due date</Text>
          <Switch value={hasDueDate} onValueChange={setHasDueDate} />
        </View>

        {hasDueDate && (
          <>
            <Pressable style={styles.input} onPress={() => setShowPicker(true)}>
              <Text>
                {dueDate.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
              </Text>
            </Pressable>
            {showPicker && (
              <DateTimePicker
                value={dueDate}
                mode="datetime"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={(_event, selected) => {
                  setShowPicker(Platform.OS === 'ios');
                  if (selected) setDueDate(selected);
                }}
              />
            )}

            {calendars.length > 0 && (
              <>
                <Text style={styles.label}>Calendar</Text>
                {calendars.map((cal) => (
                  <Pressable
                    key={cal.id}
                    style={[
                      styles.calendarOption,
                      calendarId === cal.id && styles.calendarOptionSelected,
                    ]}
                    onPress={() => setCalendarId(cal.id)}
                  >
                    <Text>
                      {cal.title} ({cal.source})
                    </Text>
                  </Pressable>
                ))}
              </>
            )}
          </>
        )}

        <View style={styles.buttonRow}>
          <Pressable style={[styles.button, styles.cancelButton]} onPress={onClose}>
            <Text style={styles.cancelText}>Cancel</Text>
          </Pressable>
          <Pressable style={[styles.button, styles.saveButton]} onPress={handleSave}>
            <Text style={styles.saveText}>Save</Text>
          </Pressable>
        </View>
      </ScrollView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    padding: 20,
    paddingTop: 60,
  },
  heading: {
    fontSize: 22,
    fontWeight: '600',
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    color: '#666',
    marginBottom: 6,
    marginTop: 14,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  notesInput: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 20,
  },
  calendarOption: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginTop: 8,
  },
  calendarOptionSelected: {
    borderColor: '#007AFF',
    backgroundColor: '#EAF2FF',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 30,
  },
  button: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  cancelButton: {
    backgroundColor: '#f0f0f0',
  },
  saveButton: {
    backgroundColor: '#007AFF',
  },
  cancelText: {
    color: '#333',
    fontWeight: '600',
  },
  saveText: {
    color: '#fff',
    fontWeight: '600',
  },
});
