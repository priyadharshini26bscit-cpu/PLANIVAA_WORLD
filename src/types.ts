export type TabKey = 'home' | 'dashboard' | 'schedule' | 'tasks' | 'budget';

export type ThemeMode = 'light' | 'dark';

export type FestivalCategory =
  | 'Cultural'
  | 'Traditional'
  | 'Native'
  | 'Music'
  | 'Tech'
  | 'Sports'
  | 'Food';

export type EventCategory =
  | 'Cultural'
  | 'Traditional'
  | 'Native'
  | 'Music'
  | 'Tech'
  | 'Sports'
  | 'Food'
  | 'Workshop';

export type TaskPriority = 'High' | 'Medium' | 'Low';

export type ExpenseCategory =
  | 'Stage'
  | 'Decor'
  | 'Food'
  | 'Prizes'
  | 'Promo'
  | 'Misc';

export type MilestoneStatus = 'Not Started' | 'In Progress' | 'Completed';

export type ReminderType = 'Task' | 'Activity' | 'Festival';

export interface Festival {
  id: string;
  name: string;
  category: FestivalCategory;
  campus: string;
  tagline: string;
  description?: string;
  date: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  budgetLimit: number;
  currency: string;
  teamSize: number;
  accentColor: string;
  favorite?: boolean;
}

export interface FestEvent {
  id: string;
  festivalId: string;
  title: string;
  day: string; // e.g. "Day 1" or "Day 2"
  time: string; // e.g. "10:00 AM"
  venue: string;
  category: EventCategory;
  notes: string;
  saved: boolean;
}

export interface FestTask {
  id: string;
  festivalId: string;
  title: string;
  description?: string;
  assignee: string;
  dueDate?: string; // YYYY-MM-DD
  dueLabel: string;
  priority: TaskPriority;
  done: boolean;
}

export interface Expense {
  id: string;
  festivalId: string;
  title: string;
  category: ExpenseCategory;
  amount: number;
  paidBy: string;
  dateLabel: string;
}

export interface Milestone {
  id: string;
  festivalId: string;
  title: string;
  description?: string;
  targetDate: string; // YYYY-MM-DD
  status: MilestoneStatus;
}

export interface CustomReminder {
  id: string;
  title: string;
  type: ReminderType;
  date: string; // YYYY-MM-DD
  timeLabel: string; // e.g. "09:00 AM"
  done: boolean;
}

export interface AppSettings {
  taskAlertsEnabled: boolean;
  milestoneAlertsEnabled: boolean;
  festivalAlertsEnabled: boolean;
  toastFeedbackEnabled: boolean;
  showNameInGreetings: boolean;
  hideEmailOnCards: boolean;
}

export interface PlanivaState {
  hydrated: boolean;
  themeMode: ThemeMode;
  activeFestivalId: string;
  festivals: Festival[];
  events: FestEvent[];
  tasks: FestTask[];
  expenses: Expense[];
  milestones: Milestone[];
  reminders: CustomReminder[];
  readAlertIds: string[];
  settings: AppSettings;
}

export const FESTIVAL_CATEGORIES: FestivalCategory[] = [
  'Cultural',
  'Traditional',
  'Native',
  'Music',
  'Tech',
  'Sports',
  'Food',
];

export const EVENT_CATEGORIES: EventCategory[] = [
  'Cultural',
  'Traditional',
  'Native',
  'Music',
  'Tech',
  'Sports',
  'Food',
  'Workshop',
];

export const TASK_PRIORITIES: TaskPriority[] = ['High', 'Medium', 'Low'];

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Stage',
  'Decor',
  'Food',
  'Prizes',
  'Promo',
  'Misc',
];

export const MILESTONE_STATUSES: MilestoneStatus[] = [
  'Not Started',
  'In Progress',
  'Completed',
];

export const CURRENCY_OPTIONS = ['₹', '$', '€', '£'];

export const ACCENT_OPTIONS = [
  '#FF6B4A',
  '#7C3AED',
  '#0EA5E9',
  '#10B981',
  '#EC4899',
  '#F59E0B',
];
