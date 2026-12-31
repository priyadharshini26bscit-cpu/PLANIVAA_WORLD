import {
  EventCategory,
  ExpenseCategory,
  FestivalCategory,
  MilestoneStatus,
  TaskPriority,
  ThemeMode,
} from './types';

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  text: string;
  textMuted: string;
  textSoft: string;
  primary: string;
  primarySoft: string;
  success: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  danger: string;
  dangerSoft: string;
  overlay: string;
  cardShadow: string;
  heroText: string;
  heroMuted: string;
  tabBarBg: string;
}

export const LIGHT_THEME: ThemeColors = {
  background: '#FFF8F3',
  surface: '#FFFFFF',
  surfaceAlt: '#F8F1EB',
  border: '#EFE4DB',
  text: '#1E1B4B',
  textMuted: '#5B5675',
  textSoft: '#8A85A0',
  primary: '#FF6B4A',
  primarySoft: '#FFF0EB',
  success: '#10B981',
  successSoft: '#E8FAF3',
  warning: '#F59E0B',
  warningSoft: '#FEF6E4',
  danger: '#EF4444',
  dangerSoft: '#FEECEC',
  overlay: 'rgba(30, 27, 75, 0.45)',
  cardShadow: '#1E1B4B',
  heroText: '#FFFFFF',
  heroMuted: 'rgba(255, 255, 255, 0.86)',
  tabBarBg: '#FFFFFF',
};

export const DARK_THEME: ThemeColors = {
  background: '#121024',
  surface: '#1D1A36',
  surfaceAlt: '#282447',
  border: '#322D57',
  text: '#F7F5FF',
  textMuted: '#C5C0DE',
  textSoft: '#8D87AD',
  primary: '#FF7D61',
  primarySoft: '#3A232D',
  success: '#34D399',
  successSoft: '#163532',
  warning: '#FBBF24',
  warningSoft: '#3A2E1A',
  danger: '#F87171',
  dangerSoft: '#3A2029',
  overlay: 'rgba(8, 6, 20, 0.72)',
  cardShadow: '#000000',
  heroText: '#FFFFFF',
  heroMuted: 'rgba(255, 255, 255, 0.85)',
  tabBarBg: '#191630',
};

export function getThemeColors(mode: ThemeMode): ThemeColors {
  return mode === 'dark' ? DARK_THEME : LIGHT_THEME;
}

export const FESTIVAL_CATEGORY_META: Record<
  FestivalCategory,
  {
    color: string;
    bgLight: string;
    bgDark: string;
    icon: string;
    tagline: string;
  }
> = {
  Cultural: {
    color: '#FF6B4A',
    bgLight: '#FFF0EB',
    bgDark: '#3A2320',
    icon: 'color-palette',
    tagline: 'Arts, dance & campus spirit',
  },
  Traditional: {
    color: '#D97706',
    bgLight: '#FEF3C7',
    bgDark: '#3B2B14',
    icon: 'flame',
    tagline: 'Heritage, rituals & classics',
  },
  Native: {
    color: '#0D9488',
    bgLight: '#CCFBF1',
    bgDark: '#123635',
    icon: 'leaf',
    tagline: 'Indigenous roots & folk lore',
  },
  Music: {
    color: '#EC4899',
    bgLight: '#FDF2F8',
    bgDark: '#3A1E33',
    icon: 'musical-notes',
    tagline: 'Concerts, bands & DJ nights',
  },
  Tech: {
    color: '#6366F1',
    bgLight: '#EEF2FF',
    bgDark: '#23244B',
    icon: 'hardware-chip',
    tagline: 'Hackathons & maker expos',
  },
  Sports: {
    color: '#10B981',
    bgLight: '#ECFDF5',
    bgDark: '#16342C',
    icon: 'trophy',
    tagline: 'Tournaments & field meets',
  },
  Food: {
    color: '#F59E0B',
    bgLight: '#FFFBEB',
    bgDark: '#3A2D18',
    icon: 'fast-food',
    tagline: 'Stalls, feasts & cook-offs',
  },
};

export const EVENT_CATEGORY_META: Record<
  EventCategory,
  { color: string; bgLight: string; bgDark: string; icon: string }
> = {
  Cultural: { color: '#FF6B4A', bgLight: '#FFF0EB', bgDark: '#3A2320', icon: 'color-palette' },
  Traditional: { color: '#D97706', bgLight: '#FEF3C7', bgDark: '#3B2B14', icon: 'flame' },
  Native: { color: '#0D9488', bgLight: '#CCFBF1', bgDark: '#123635', icon: 'leaf' },
  Music: { color: '#EC4899', bgLight: '#FDF2F8', bgDark: '#3A1E33', icon: 'musical-notes' },
  Tech: { color: '#6366F1', bgLight: '#EEF2FF', bgDark: '#23244B', icon: 'hardware-chip' },
  Sports: { color: '#10B981', bgLight: '#ECFDF5', bgDark: '#16342C', icon: 'trophy' },
  Food: { color: '#F59E0B', bgLight: '#FFFBEB', bgDark: '#3A2D18', icon: 'fast-food' },
  Workshop: { color: '#0EA5E9', bgLight: '#F0F9FF', bgDark: '#162F42', icon: 'bulb' },
};

export const EXPENSE_CATEGORY_META: Record<
  ExpenseCategory,
  { color: string; icon: string }
> = {
  Stage: { color: '#6366F1', icon: 'mic' },
  Decor: { color: '#EC4899', icon: 'sparkles' },
  Food: { color: '#F59E0B', icon: 'restaurant' },
  Prizes: { color: '#10B981', icon: 'ribbon' },
  Promo: { color: '#0EA5E9', icon: 'megaphone' },
  Misc: { color: '#8B5CF6', icon: 'cube' },
};

export const PRIORITY_META: Record<
  TaskPriority,
  { color: string; bgLight: string; bgDark: string }
> = {
  High: { color: '#EF4444', bgLight: '#FEECEC', bgDark: '#3A2029' },
  Medium: { color: '#F59E0B', bgLight: '#FEF6E4', bgDark: '#3A2E1A' },
  Low: { color: '#10B981', bgLight: '#E8FAF3', bgDark: '#163532' },
};

export const MILESTONE_STATUS_META: Record<
  MilestoneStatus,
  { color: string; bgLight: string; bgDark: string; icon: string }
> = {
  'Not Started': {
    color: '#64748B',
    bgLight: '#F1F5F9',
    bgDark: '#262B3D',
    icon: 'ellipse-outline',
  },
  'In Progress': {
    color: '#F59E0B',
    bgLight: '#FEF6E4',
    bgDark: '#3A2E1A',
    icon: 'time',
  },
  Completed: {
    color: '#10B981',
    bgLight: '#E8FAF3',
    bgDark: '#163532',
    icon: 'checkmark-circle',
  },
};
