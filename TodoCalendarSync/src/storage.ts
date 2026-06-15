import AsyncStorage from '@react-native-async-storage/async-storage';
import { Todo } from './types';

const TODOS_KEY = 'todos';
const CALENDAR_ID_KEY = 'selectedCalendarId';

export async function loadTodos(): Promise<Todo[]> {
  const raw = await AsyncStorage.getItem(TODOS_KEY);
  return raw ? JSON.parse(raw) : [];
}

export async function saveTodos(todos: Todo[]): Promise<void> {
  await AsyncStorage.setItem(TODOS_KEY, JSON.stringify(todos));
}

export async function loadSelectedCalendarId(): Promise<string | null> {
  return AsyncStorage.getItem(CALENDAR_ID_KEY);
}

export async function saveSelectedCalendarId(calendarId: string): Promise<void> {
  await AsyncStorage.setItem(CALENDAR_ID_KEY, calendarId);
}
