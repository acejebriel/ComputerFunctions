export type Todo = {
  id: string;
  title: string;
  notes?: string;
  dueDate?: string; // ISO string, undefined = no due date / not on calendar
  completed: boolean;
  calendarEventId?: string;
  calendarId?: string;
};
