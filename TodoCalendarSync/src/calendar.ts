import * as Calendar from 'expo-calendar';

export type CalendarOption = {
  id: string;
  title: string;
  source: string;
};

export async function requestCalendarPermission(): Promise<boolean> {
  const { status } = await Calendar.requestCalendarPermissionsAsync();
  return status === 'granted';
}

export async function getWritableCalendars(): Promise<CalendarOption[]> {
  const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
  return calendars
    .filter((cal) => cal.allowsModifications)
    .map((cal) => ({
      id: cal.id,
      title: cal.title,
      source: cal.source?.name ?? 'Unknown',
    }));
}

export async function createTodoEvent(
  calendarId: string,
  title: string,
  dueDate: Date,
  notes?: string
): Promise<string> {
  return Calendar.createEventAsync(calendarId, {
    title,
    notes,
    startDate: dueDate,
    endDate: new Date(dueDate.getTime() + 30 * 60 * 1000),
    allDay: false,
  });
}

export async function updateTodoEvent(
  eventId: string,
  title: string,
  dueDate: Date,
  notes?: string
): Promise<void> {
  await Calendar.updateEventAsync(eventId, {
    title,
    notes,
    startDate: dueDate,
    endDate: new Date(dueDate.getTime() + 30 * 60 * 1000),
  });
}

export async function deleteTodoEvent(eventId: string): Promise<void> {
  try {
    await Calendar.deleteEventAsync(eventId);
  } catch {
    // Event may already be gone (deleted from the calendar app directly) - ignore.
  }
}
