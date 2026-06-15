# TodoCalendarSync

A simple to-do list app for iPhone (built with Expo/React Native) that syncs
to-dos with due dates to your device's Calendar app — which can include both
**Apple Calendar (iCloud)** and **Google Calendar**.

## How the calendar sync works

iOS lets you add Google accounts under **Settings → Calendar → Accounts**.
Once added, your Google calendars show up alongside your iCloud calendars in
the iPhone's built-in Calendar app — and this app can read/write to *any*
calendar on your device through that single system integration (no separate
Google login needed in the app).

When you give a to-do a due date:
- A calendar event is created on the calendar you choose.
- If you change the due date later, the event is updated.
- If you delete the to-do, the event is deleted too.
- If you remove the due date from a to-do, the event is deleted.

## Running it on your iPhone (free, no Mac needed)

1. Install the **Expo Go** app from the App Store on your iPhone.
2. On a computer with [Node.js](https://nodejs.org) installed, clone this repo
   and run:
   ```bash
   cd TodoCalendarSync
   npm install
   npx expo start
   ```
3. Scan the QR code shown in the terminal with your iPhone's Camera app (or
   the Expo Go app). It will open in Expo Go.
4. Allow calendar access when prompted.

If you've added your Google account in iPhone Settings → Calendar →
Accounts, your Google calendars will appear in the "Calendar" picker when you
add a to-do with a due date.

## Editing the app to your liking

- `App.tsx` — main screen, list of to-dos, add/edit/delete/toggle logic, and
  the sync logic that creates/updates/deletes calendar events.
- `src/components/TodoFormModal.tsx` — the add/edit form (title, notes, due
  date, calendar picker). Add fields here (e.g. priority, tags) as you like.
- `src/components/TodoItem.tsx` — how each row in the list is rendered.
- `src/calendar.ts` — calendar permission and event create/update/delete
  helpers (expo-calendar).
- `src/storage.ts` — local storage of to-dos and the default calendar choice
  (AsyncStorage, on-device only).
- `src/types.ts` — the `Todo` data shape.

## Notes / limitations

- To-dos are stored locally on your device only (no cloud account/login).
- The calendar event created for a to-do is a 30-minute event starting at the
  due date/time — tweak the duration in `src/calendar.ts` if you'd like.
- Completing a to-do does **not** delete its calendar event by default — only
  editing the due date or deleting the to-do affects the calendar.
