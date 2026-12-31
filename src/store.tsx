import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from 'react';
import { buildSeedState } from './seedData';
import { loadPlanivaState, savePlanivaState } from './storage';
import { getThemeColors, ThemeColors } from './theme';
import {
  AppSettings,
  CustomReminder,
  Expense,
  Festival,
  FestEvent,
  FestTask,
  MILESTONE_STATUSES,
  Milestone,
  PlanivaState,
  ThemeMode,
} from './types';
import { createId } from './utils';

type Action =
  | { type: 'HYDRATE'; payload: PlanivaState }
  | { type: 'RESET_DEMO' }
  | { type: 'SET_THEME'; payload: ThemeMode }
  | { type: 'SET_ACTIVE_FESTIVAL'; payload: string }
  | {
      type: 'ADD_FESTIVAL';
      payload: Omit<Festival, 'id'>;
      starterTasks?: Array<Omit<FestTask, 'id' | 'festivalId'>>;
    }
  | { type: 'UPDATE_FESTIVAL'; payload: Festival }
  | { type: 'TOGGLE_FESTIVAL_FAVORITE'; payload: string }
  | { type: 'DELETE_FESTIVAL'; payload: string }
  | { type: 'ADD_EVENT'; payload: Omit<FestEvent, 'id' | 'festivalId'> }
  | { type: 'UPDATE_EVENT'; payload: FestEvent }
  | { type: 'TOGGLE_EVENT_SAVED'; payload: string }
  | { type: 'DELETE_EVENT'; payload: string }
  | {
      type: 'ADD_TASK';
      payload: Omit<FestTask, 'id' | 'festivalId'> & { festivalId?: string };
    }
  | { type: 'UPDATE_TASK'; payload: FestTask }
  | { type: 'TOGGLE_TASK_DONE'; payload: string }
  | { type: 'DELETE_TASK'; payload: string }
  | { type: 'ADD_EXPENSE'; payload: Omit<Expense, 'id' | 'festivalId'> }
  | { type: 'UPDATE_EXPENSE'; payload: Expense }
  | { type: 'DELETE_EXPENSE'; payload: string }
  | {
      type: 'ADD_MILESTONE';
      payload: Omit<Milestone, 'id' | 'festivalId'> & { festivalId?: string };
    }
  | { type: 'UPDATE_MILESTONE'; payload: Milestone }
  | { type: 'CYCLE_MILESTONE_STATUS'; payload: string }
  | { type: 'DELETE_MILESTONE'; payload: string }
  | { type: 'ADD_REMINDER'; payload: Omit<CustomReminder, 'id'> }
  | { type: 'TOGGLE_REMINDER_DONE'; payload: string }
  | { type: 'DELETE_REMINDER'; payload: string }
  | { type: 'MARK_ALERTS_READ'; payload: string[] }
  | { type: 'CLEAR_READ_ALERTS' }
  | { type: 'UPDATE_SETTINGS'; payload: Partial<AppSettings> };

const initialSeed = buildSeedState();
const initialState: PlanivaState = {
  ...initialSeed,
  hydrated: false,
};

function reducer(state: PlanivaState, action: Action): PlanivaState {
  switch (action.type) {
    case 'HYDRATE':
      return { ...action.payload, hydrated: true };

    case 'RESET_DEMO': {
      const fresh = buildSeedState();
      return {
        ...fresh,
        themeMode: state.themeMode,
        hydrated: true,
      };
    }

    case 'SET_THEME':
      return { ...state, themeMode: action.payload };

    case 'SET_ACTIVE_FESTIVAL':
      if (!state.festivals.some((f) => f.id === action.payload)) return state;
      return { ...state, activeFestivalId: action.payload };

    case 'ADD_FESTIVAL': {
      const newFestival: Festival = {
        ...action.payload,
        id: createId('fest'),
      };
      const addedTasks: FestTask[] = (action.starterTasks ?? []).map((task) => ({
        ...task,
        id: createId('tsk'),
        festivalId: newFestival.id,
      }));
      return {
        ...state,
        festivals: [newFestival, ...state.festivals],
        activeFestivalId: newFestival.id,
        tasks: addedTasks.length > 0 ? [...addedTasks, ...state.tasks] : state.tasks,
      };
    }

    case 'UPDATE_FESTIVAL':
      return {
        ...state,
        festivals: state.festivals.map((f) =>
          f.id === action.payload.id ? action.payload : f
        ),
      };

    case 'TOGGLE_FESTIVAL_FAVORITE':
      return {
        ...state,
        festivals: state.festivals.map((f) =>
          f.id === action.payload ? { ...f, favorite: !f.favorite } : f
        ),
      };

    case 'DELETE_FESTIVAL': {
      if (state.festivals.length <= 1) return state;
      const remaining = state.festivals.filter((f) => f.id !== action.payload);
      return {
        ...state,
        festivals: remaining,
        activeFestivalId:
          state.activeFestivalId === action.payload
            ? remaining[0].id
            : state.activeFestivalId,
        events: state.events.filter((e) => e.festivalId !== action.payload),
        tasks: state.tasks.filter((t) => t.festivalId !== action.payload),
        expenses: state.expenses.filter((x) => x.festivalId !== action.payload),
        milestones: state.milestones.filter(
          (m) => m.festivalId !== action.payload
        ),
      };
    }

    case 'ADD_EVENT': {
      const newEvent: FestEvent = {
        ...action.payload,
        id: createId('evt'),
        festivalId: state.activeFestivalId,
      };
      return { ...state, events: [newEvent, ...state.events] };
    }

    case 'UPDATE_EVENT':
      return {
        ...state,
        events: state.events.map((e) =>
          e.id === action.payload.id ? action.payload : e
        ),
      };

    case 'TOGGLE_EVENT_SAVED':
      return {
        ...state,
        events: state.events.map((e) =>
          e.id === action.payload ? { ...e, saved: !e.saved } : e
        ),
      };

    case 'DELETE_EVENT':
      return {
        ...state,
        events: state.events.filter((e) => e.id !== action.payload),
      };

    case 'ADD_TASK': {
      const newTask: FestTask = {
        ...action.payload,
        id: createId('tsk'),
        festivalId: action.payload.festivalId ?? state.activeFestivalId,
      };
      return { ...state, tasks: [newTask, ...state.tasks] };
    }

    case 'UPDATE_TASK':
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === action.payload.id ? action.payload : t
        ),
      };

    case 'TOGGLE_TASK_DONE':
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === action.payload ? { ...t, done: !t.done } : t
        ),
      };

    case 'DELETE_TASK':
      return {
        ...state,
        tasks: state.tasks.filter((t) => t.id !== action.payload),
      };

    case 'ADD_EXPENSE': {
      const newExpense: Expense = {
        ...action.payload,
        id: createId('exp'),
        festivalId: state.activeFestivalId,
      };
      return { ...state, expenses: [newExpense, ...state.expenses] };
    }

    case 'UPDATE_EXPENSE':
      return {
        ...state,
        expenses: state.expenses.map((x) =>
          x.id === action.payload.id ? action.payload : x
        ),
      };

    case 'DELETE_EXPENSE':
      return {
        ...state,
        expenses: state.expenses.filter((x) => x.id !== action.payload),
      };

    case 'ADD_MILESTONE': {
      const newMilestone: Milestone = {
        ...action.payload,
        id: createId('ms'),
        festivalId: action.payload.festivalId ?? state.activeFestivalId,
      };
      return { ...state, milestones: [newMilestone, ...state.milestones] };
    }

    case 'UPDATE_MILESTONE':
      return {
        ...state,
        milestones: state.milestones.map((m) =>
          m.id === action.payload.id ? action.payload : m
        ),
      };

    case 'CYCLE_MILESTONE_STATUS':
      return {
        ...state,
        milestones: state.milestones.map((m) => {
          if (m.id !== action.payload) return m;
          const idx = MILESTONE_STATUSES.indexOf(m.status);
          const nextStatus =
            MILESTONE_STATUSES[(idx + 1) % MILESTONE_STATUSES.length];
          return { ...m, status: nextStatus };
        }),
      };

    case 'DELETE_MILESTONE':
      return {
        ...state,
        milestones: state.milestones.filter((m) => m.id !== action.payload),
      };

    case 'ADD_REMINDER': {
      const next: CustomReminder = { ...action.payload, id: createId('rem') };
      return { ...state, reminders: [next, ...state.reminders] };
    }

    case 'TOGGLE_REMINDER_DONE':
      return {
        ...state,
        reminders: state.reminders.map((r) =>
          r.id === action.payload ? { ...r, done: !r.done } : r
        ),
      };

    case 'DELETE_REMINDER':
      return {
        ...state,
        reminders: state.reminders.filter((r) => r.id !== action.payload),
      };

    case 'MARK_ALERTS_READ': {
      const merged = Array.from(
        new Set([...state.readAlertIds, ...action.payload])
      );
      return { ...state, readAlertIds: merged };
    }

    case 'CLEAR_READ_ALERTS':
      return { ...state, readAlertIds: [] };

    case 'UPDATE_SETTINGS':
      return {
        ...state,
        settings: { ...state.settings, ...action.payload },
      };

    default:
      return state;
  }
}

interface PlanivaContextValue {
  state: PlanivaState;
  colors: ThemeColors;
  activeFestival: Festival;
  festivalEvents: FestEvent[];
  festivalTasks: FestTask[];
  festivalExpenses: Expense[];
  festivalMilestones: Milestone[];
  favoriteFestivals: Festival[];
  totalSpent: number;
  completedTasksCount: number;
  pendingTasksCount: number;
  toggleTheme: () => void;
  resetDemoData: () => void;
  setActiveFestival: (id: string) => void;
  addFestival: (
    festival: Omit<Festival, 'id'>,
    starterTasks?: Array<Omit<FestTask, 'id' | 'festivalId'>>
  ) => void;
  updateFestival: (festival: Festival) => void;
  toggleFestivalFavorite: (id: string) => void;
  deleteFestival: (id: string) => void;
  addEvent: (event: Omit<FestEvent, 'id' | 'festivalId'>) => void;
  updateEvent: (event: FestEvent) => void;
  toggleEventSaved: (id: string) => void;
  deleteEvent: (id: string) => void;
  addTask: (
    task: Omit<FestTask, 'id' | 'festivalId'> & { festivalId?: string }
  ) => void;
  updateTask: (task: FestTask) => void;
  toggleTaskDone: (id: string) => void;
  deleteTask: (id: string) => void;
  addExpense: (expense: Omit<Expense, 'id' | 'festivalId'>) => void;
  updateExpense: (expense: Expense) => void;
  deleteExpense: (id: string) => void;
  addMilestone: (
    milestone: Omit<Milestone, 'id' | 'festivalId'> & { festivalId?: string }
  ) => void;
  updateMilestone: (milestone: Milestone) => void;
  cycleMilestoneStatus: (id: string) => void;
  deleteMilestone: (id: string) => void;
  addReminder: (reminder: Omit<CustomReminder, 'id'>) => void;
  toggleReminderDone: (id: string) => void;
  deleteReminder: (id: string) => void;
  markAlertsRead: (ids: string[]) => void;
  clearReadAlerts: () => void;
  updateSettings: (updates: Partial<AppSettings>) => void;
}

const PlanivaContext = createContext<PlanivaContextValue | null>(null);

export const PlanivaProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    let mounted = true;
    loadPlanivaState().then((saved) => {
      if (!mounted) return;
      dispatch({ type: 'HYDRATE', payload: saved ?? buildSeedState() });
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!state.hydrated) return;
    savePlanivaState(state);
  }, [state]);

  const activeFestival = useMemo(() => {
    return (
      state.festivals.find((f) => f.id === state.activeFestivalId) ??
      state.festivals[0]
    );
  }, [state.festivals, state.activeFestivalId]);

  const festivalEvents = useMemo(
    () => state.events.filter((e) => e.festivalId === activeFestival.id),
    [state.events, activeFestival.id]
  );

  const festivalTasks = useMemo(
    () => state.tasks.filter((t) => t.festivalId === activeFestival.id),
    [state.tasks, activeFestival.id]
  );

  const festivalExpenses = useMemo(
    () => state.expenses.filter((x) => x.festivalId === activeFestival.id),
    [state.expenses, activeFestival.id]
  );

  const festivalMilestones = useMemo(
    () => state.milestones.filter((m) => m.festivalId === activeFestival.id),
    [state.milestones, activeFestival.id]
  );

  const favoriteFestivals = useMemo(
    () => state.festivals.filter((f) => Boolean(f.favorite)),
    [state.festivals]
  );

  const totalSpent = useMemo(
    () => festivalExpenses.reduce((sum, item) => sum + item.amount, 0),
    [festivalExpenses]
  );

  const completedTasksCount = useMemo(
    () => festivalTasks.filter((t) => t.done).length,
    [festivalTasks]
  );

  const pendingTasksCount = festivalTasks.length - completedTasksCount;

  const colors = useMemo(
    () => getThemeColors(state.themeMode),
    [state.themeMode]
  );

  const toggleTheme = useCallback(() => {
    dispatch({
      type: 'SET_THEME',
      payload: state.themeMode === 'dark' ? 'light' : 'dark',
    });
  }, [state.themeMode]);

  const resetDemoData = useCallback(() => {
    dispatch({ type: 'RESET_DEMO' });
  }, []);

  const setActiveFestival = useCallback((id: string) => {
    dispatch({ type: 'SET_ACTIVE_FESTIVAL', payload: id });
  }, []);

  const addFestival = useCallback(
    (
      festival: Omit<Festival, 'id'>,
      starterTasks?: Array<Omit<FestTask, 'id' | 'festivalId'>>
    ) => {
      dispatch({ type: 'ADD_FESTIVAL', payload: festival, starterTasks });
    },
    []
  );

  const updateFestival = useCallback((festival: Festival) => {
    dispatch({ type: 'UPDATE_FESTIVAL', payload: festival });
  }, []);

  const toggleFestivalFavorite = useCallback((id: string) => {
    dispatch({ type: 'TOGGLE_FESTIVAL_FAVORITE', payload: id });
  }, []);

  const deleteFestival = useCallback((id: string) => {
    dispatch({ type: 'DELETE_FESTIVAL', payload: id });
  }, []);

  const addEvent = useCallback((event: Omit<FestEvent, 'id' | 'festivalId'>) => {
    dispatch({ type: 'ADD_EVENT', payload: event });
  }, []);

  const updateEvent = useCallback((event: FestEvent) => {
    dispatch({ type: 'UPDATE_EVENT', payload: event });
  }, []);

  const toggleEventSaved = useCallback((id: string) => {
    dispatch({ type: 'TOGGLE_EVENT_SAVED', payload: id });
  }, []);

  const deleteEvent = useCallback((id: string) => {
    dispatch({ type: 'DELETE_EVENT', payload: id });
  }, []);

  const addTask = useCallback(
    (task: Omit<FestTask, 'id' | 'festivalId'> & { festivalId?: string }) => {
      dispatch({ type: 'ADD_TASK', payload: task });
    },
    []
  );

  const updateTask = useCallback((task: FestTask) => {
    dispatch({ type: 'UPDATE_TASK', payload: task });
  }, []);

  const toggleTaskDone = useCallback((id: string) => {
    dispatch({ type: 'TOGGLE_TASK_DONE', payload: id });
  }, []);

  const deleteTask = useCallback((id: string) => {
    dispatch({ type: 'DELETE_TASK', payload: id });
  }, []);

  const addExpense = useCallback(
    (expense: Omit<Expense, 'id' | 'festivalId'>) => {
      dispatch({ type: 'ADD_EXPENSE', payload: expense });
    },
    []
  );

  const updateExpense = useCallback((expense: Expense) => {
    dispatch({ type: 'UPDATE_EXPENSE', payload: expense });
  }, []);

  const deleteExpense = useCallback((id: string) => {
    dispatch({ type: 'DELETE_EXPENSE', payload: id });
  }, []);

  const addMilestone = useCallback(
    (
      milestone: Omit<Milestone, 'id' | 'festivalId'> & { festivalId?: string }
    ) => {
      dispatch({ type: 'ADD_MILESTONE', payload: milestone });
    },
    []
  );

  const updateMilestone = useCallback((milestone: Milestone) => {
    dispatch({ type: 'UPDATE_MILESTONE', payload: milestone });
  }, []);

  const cycleMilestoneStatus = useCallback((id: string) => {
    dispatch({ type: 'CYCLE_MILESTONE_STATUS', payload: id });
  }, []);

  const deleteMilestone = useCallback((id: string) => {
    dispatch({ type: 'DELETE_MILESTONE', payload: id });
  }, []);

  const addReminder = useCallback((reminder: Omit<CustomReminder, 'id'>) => {
    dispatch({ type: 'ADD_REMINDER', payload: reminder });
  }, []);

  const toggleReminderDone = useCallback((id: string) => {
    dispatch({ type: 'TOGGLE_REMINDER_DONE', payload: id });
  }, []);

  const deleteReminder = useCallback((id: string) => {
    dispatch({ type: 'DELETE_REMINDER', payload: id });
  }, []);

  const markAlertsRead = useCallback((ids: string[]) => {
    dispatch({ type: 'MARK_ALERTS_READ', payload: ids });
  }, []);

  const clearReadAlerts = useCallback(() => {
    dispatch({ type: 'CLEAR_READ_ALERTS' });
  }, []);

  const updateSettings = useCallback((updates: Partial<AppSettings>) => {
    dispatch({ type: 'UPDATE_SETTINGS', payload: updates });
  }, []);

  const value = useMemo<PlanivaContextValue>(
    () => ({
      state,
      colors,
      activeFestival,
      festivalEvents,
      festivalTasks,
      festivalExpenses,
      festivalMilestones,
      favoriteFestivals,
      totalSpent,
      completedTasksCount,
      pendingTasksCount,
      toggleTheme,
      resetDemoData,
      setActiveFestival,
      addFestival,
      updateFestival,
      toggleFestivalFavorite,
      deleteFestival,
      addEvent,
      updateEvent,
      toggleEventSaved,
      deleteEvent,
      addTask,
      updateTask,
      toggleTaskDone,
      deleteTask,
      addExpense,
      updateExpense,
      deleteExpense,
      addMilestone,
      updateMilestone,
      cycleMilestoneStatus,
      deleteMilestone,
      addReminder,
      toggleReminderDone,
      deleteReminder,
      markAlertsRead,
      clearReadAlerts,
      updateSettings,
    }),
    [
      state,
      colors,
      activeFestival,
      festivalEvents,
      festivalTasks,
      festivalExpenses,
      festivalMilestones,
      favoriteFestivals,
      totalSpent,
      completedTasksCount,
      pendingTasksCount,
      toggleTheme,
      resetDemoData,
      setActiveFestival,
      addFestival,
      updateFestival,
      toggleFestivalFavorite,
      deleteFestival,
      addEvent,
      updateEvent,
      toggleEventSaved,
      deleteEvent,
      addTask,
      updateTask,
      toggleTaskDone,
      deleteTask,
      addExpense,
      updateExpense,
      deleteExpense,
      addMilestone,
      updateMilestone,
      cycleMilestoneStatus,
      deleteMilestone,
      addReminder,
      toggleReminderDone,
      deleteReminder,
      markAlertsRead,
      clearReadAlerts,
      updateSettings,
    ]
  );

  return (
    <PlanivaContext.Provider value={value}>{children}</PlanivaContext.Provider>
  );
};

export function usePlaniva(): PlanivaContextValue {
  const ctx = useContext(PlanivaContext);
  if (!ctx) {
    throw new Error('usePlaniva must be used inside PlanivaProvider');
  }
  return ctx;
}
