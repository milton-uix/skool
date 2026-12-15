// src/lib/tabState.ts
// Remembers each tab's view state while the app is running (OD-02).
// Lives in memory only, so a page reload / reopened app starts fresh on Calendar.
export interface CalendarTabState {
  selected: string;
  mode: 'month' | 'week';
  scrollTop: number;
}
export interface UpdatesTabState {
  filter: string;
  search: string;
  scrollTop: number;
}
export const tabState: { calendar?: CalendarTabState; updates?: UpdatesTabState } = {};
export const resetTabState = (): void => {
  delete tabState.calendar;
  delete tabState.updates;
};
