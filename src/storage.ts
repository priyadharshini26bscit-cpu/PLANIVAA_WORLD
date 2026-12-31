import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  AppSettings,
  FESTIVAL_CATEGORIES,
  Festival,
  FestivalCategory,
  PlanivaState,
} from './types';

export const DEFAULT_SETTINGS: AppSettings = {
  taskAlertsEnabled: true,
  milestoneAlertsEnabled: true,
  festivalAlertsEnabled: true,
  toastFeedbackEnabled: true,
  showNameInGreetings: true,
  hideEmailOnCards: false,
};

const STORAGE_KEY = 'planiva_state_v1';

function normalizeCategory(value: unknown): FestivalCategory {
  return typeof value === 'string' &&
    FESTIVAL_CATEGORIES.includes(value as FestivalCategory)
    ? (value as FestivalCategory)
    : 'Cultural';
}

export async function loadPlanivaState(): Promise<PlanivaState | null> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PlanivaState>;
    if (
      !parsed ||
      !Array.isArray(parsed.festivals) ||
      parsed.festivals.length === 0
    ) {
      return null;
    }
    const migratedFestivals: Festival[] = parsed.festivals.map((fest) => ({
      ...fest,
      category: normalizeCategory(fest.category),
      favorite: Boolean(fest.favorite),
    }));
    return {
      hydrated: true,
      themeMode: parsed.themeMode === 'dark' ? 'dark' : 'light',
      activeFestivalId:
        typeof parsed.activeFestivalId === 'string' &&
        migratedFestivals.some((f) => f.id === parsed.activeFestivalId)
          ? parsed.activeFestivalId
          : migratedFestivals[0].id,
      festivals: migratedFestivals,
      events: Array.isArray(parsed.events) ? parsed.events : [],
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
      expenses: Array.isArray(parsed.expenses) ? parsed.expenses : [],
      milestones: Array.isArray(parsed.milestones) ? parsed.milestones : [],
      reminders: Array.isArray(parsed.reminders) ? parsed.reminders : [],
      readAlertIds: Array.isArray(parsed.readAlertIds)
        ? parsed.readAlertIds
        : [],
      settings: {
        ...DEFAULT_SETTINGS,
        ...(parsed.settings ?? {}),
      },
    };
  } catch {
    return null;
  }
}

export async function savePlanivaState(state: PlanivaState): Promise<void> {
  try {
    const { hydrated: _hydrated, ...persistable } = state;
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(persistable));
  } catch {
    // Ignore persistence failures gracefully so UI stays responsive.
  }
}
