import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import 'react-native-get-random-values';
import { v4 as uuidv4 } from 'uuid';

import TodoItem from './src/components/TodoItem';
import TodoFormModal from './src/components/TodoFormModal';
import {
  CalendarOption,
  createTodoEvent,
  deleteTodoEvent,
  getWritableCalendars,
  requestCalendarPermission,
  updateTodoEvent,
} from './src/calendar';
import {
  loadSelectedCalendarId,
  loadTodos,
  saveSelectedCalendarId,
  saveTodos,
} from './src/storage';
import { Todo } from './src/types';

export default function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [calendars, setCalendars] = useState<CalendarOption[]>([]);
  const [defaultCalendarId, setDefaultCalendarId] = useState<string | undefined>();
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTodo, setEditingTodo] = useState<Todo | undefined>();

  useEffect(() => {
    (async () => {
      const storedTodos = await loadTodos();
      setTodos(storedTodos);

      const granted = await requestCalendarPermission();
      if (granted) {
        const writable = await getWritableCalendars();
        setCalendars(writable);

        const storedCalendarId = await loadSelectedCalendarId();
        const validStored = writable.find((c) => c.id === storedCalendarId);
        const fallback = writable[0]?.id;
        const chosen = validStored ? storedCalendarId! : fallback;
        if (chosen) {
          setDefaultCalendarId(chosen);
          await saveSelectedCalendarId(chosen);
        }
      } else {
        Alert.alert(
          'Calendar access needed',
          'Allow calendar access in Settings to sync to-dos with your Apple and Google calendars.'
        );
      }
      setLoading(false);
    })();
  }, []);

  const persist = async (next: Todo[]) => {
    setTodos(next);
    await saveTodos(next);
  };

  const openNewTodo = () => {
    setEditingTodo(undefined);
    setModalVisible(true);
  };

  const openEditTodo = (todo: Todo) => {
    setEditingTodo(todo);
    setModalVisible(true);
  };

  const handleSave = async (data: {
    title: string;
    notes?: string;
    dueDate?: Date;
    calendarId?: string;
  }) => {
    setModalVisible(false);

    if (editingTodo) {
      let { calendarEventId, calendarId } = editingTodo;

      if (data.dueDate && data.calendarId) {
        if (calendarEventId && calendarId === data.calendarId) {
          await updateTodoEvent(calendarEventId, data.title, data.dueDate, data.notes);
        } else {
          if (calendarEventId) {
            await deleteTodoEvent(calendarEventId);
          }
          calendarEventId = await createTodoEvent(
            data.calendarId,
            data.title,
            data.dueDate,
            data.notes
          );
          calendarId = data.calendarId;
        }
      } else if (calendarEventId) {
        await deleteTodoEvent(calendarEventId);
        calendarEventId = undefined;
        calendarId = undefined;
      }

      const updated: Todo = {
        ...editingTodo,
        title: data.title,
        notes: data.notes,
        dueDate: data.dueDate?.toISOString(),
        calendarEventId,
        calendarId,
      };
      await persist(todos.map((t) => (t.id === editingTodo.id ? updated : t)));
    } else {
      let calendarEventId: string | undefined;
      let calendarId: string | undefined;

      if (data.dueDate && data.calendarId) {
        calendarEventId = await createTodoEvent(
          data.calendarId,
          data.title,
          data.dueDate,
          data.notes
        );
        calendarId = data.calendarId;
      }

      const newTodo: Todo = {
        id: uuidv4(),
        title: data.title,
        notes: data.notes,
        dueDate: data.dueDate?.toISOString(),
        completed: false,
        calendarEventId,
        calendarId,
      };
      await persist([newTodo, ...todos]);
    }
  };

  const handleToggle = async (id: string) => {
    await persist(todos.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));
  };

  const handleDelete = async (id: string) => {
    const todo = todos.find((t) => t.id === id);
    if (todo?.calendarEventId) {
      await deleteTodoEvent(todo.calendarEventId);
    }
    await persist(todos.filter((t) => t.id !== id));
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="auto" />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My To-Dos</Text>
        <Pressable style={styles.addButton} onPress={openNewTodo}>
          <Text style={styles.addButtonText}>+ New</Text>
        </Pressable>
      </View>

      {calendars.length === 0 && (
        <Text style={styles.warning}>
          No writable calendars found. Add a calendar account (e.g. Google) in iPhone Settings →
          Calendar → Accounts, or grant calendar permission, to enable syncing.
        </Text>
      )}

      <FlatList
        data={todos}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TodoItem
            todo={item}
            onToggle={handleToggle}
            onPress={openEditTodo}
            onDelete={handleDelete}
          />
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>No to-dos yet. Tap "+ New" to add one.</Text>
        }
      />

      <TodoFormModal
        visible={modalVisible}
        initialTodo={editingTodo}
        calendars={calendars}
        defaultCalendarId={defaultCalendarId}
        onClose={() => setModalVisible(false)}
        onSave={handleSave}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingTop: 60,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
  },
  addButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  warning: {
    color: '#B45309',
    backgroundColor: '#FEF3C7',
    padding: 10,
    marginHorizontal: 16,
    borderRadius: 8,
    fontSize: 13,
    marginBottom: 8,
  },
  empty: {
    textAlign: 'center',
    color: '#999',
    marginTop: 40,
  },
});
