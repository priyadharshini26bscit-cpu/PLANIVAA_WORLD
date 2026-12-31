import React, { useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { BottomTabs } from './src/components/BottomTabs';
import { EventModal } from './src/components/EventModal';
import { ExpenseModal } from './src/components/ExpenseModal';
import { FestivalModal } from './src/components/FestivalModal';
import { TaskModal } from './src/components/TaskModal';
import { BudgetScreen } from './src/screens/BudgetScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { ScheduleScreen } from './src/screens/ScheduleScreen';
import { TasksScreen } from './src/screens/TasksScreen';
import { PlanivaProvider, usePlaniva } from './src/store';
import { Expense, FestEvent, FestTask, TabKey } from './src/types';

function PlanivaShell() {
  const insets = useSafeAreaInsets();
  const { state, colors, activeFestival, toggleTheme } = usePlaniva();
  const accent = activeFestival.accentColor || colors.primary;

  const [activeTab, setActiveTab] = useState<TabKey>('home');
  const [festModalOpen, setFestModalOpen] = useState(false);

  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<FestEvent | null>(null);

  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<FestTask | null>(null);

  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

  const openAddEvent = () => {
    setEditingEvent(null);
    setEventModalOpen(true);
  };

  const openEditEvent = (event: FestEvent) => {
    setEditingEvent(event);
    setEventModalOpen(true);
  };

  const openAddTask = () => {
    setEditingTask(null);
    setTaskModalOpen(true);
  };

  const openEditTask = (task: FestTask) => {
    setEditingTask(task);
    setTaskModalOpen(true);
  };

  const openAddExpense = () => {
    setEditingExpense(null);
    setExpenseModalOpen(true);
  };

  const openEditExpense = (expense: Expense) => {
    setEditingExpense(expense);
    setExpenseModalOpen(true);
  };

  if (!state.hydrated) {
    return (
      <View
        style={[
          styles.loading,
          { backgroundColor: colors.background },
        ]}
      >
        <ActivityIndicator size="large" color={accent} />
        <Text style={[styles.loadingText, { color: colors.textMuted }]}>
          Loading Planiva...
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.outer, { backgroundColor: colors.background }]}>
      <StatusBar style={state.themeMode === 'dark' ? 'light' : 'dark'} />
      <View style={[styles.shell, { backgroundColor: colors.background }]}>
        {/* Top App Bar */}
        <View
          style={[
            styles.header,
            {
              paddingTop: Math.max(
                insets.top + 8,
                Platform.OS === 'android' ? 14 : 10
              ),
            },
          ]}
        >
          <View style={styles.brandRow}>
            <View style={[styles.logoBadge, { backgroundColor: accent }]}>
              <Ionicons name="sparkles" size={16} color="#FFFFFF" />
            </View>
            <Text style={[styles.brandName, { color: colors.text }]}>
              Planiva
            </Text>
          </View>

          <View style={styles.headerActions}>
            <TouchableOpacity
              onPress={() => setFestModalOpen(true)}
              activeOpacity={0.8}
              style={[
                styles.festChip,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
              accessibilityLabel="Switch or manage festivals"
            >
              <View
                style={[styles.festDot, { backgroundColor: accent }]}
              />
              <Text
                style={[styles.festChipText, { color: colors.text }]}
                numberOfLines={1}
              >
                {activeFestival.name}
              </Text>
              <Ionicons
                name="chevron-down"
                size={14}
                color={colors.textSoft}
              />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={toggleTheme}
              activeOpacity={0.8}
              style={[
                styles.iconBtn,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
              accessibilityLabel="Toggle dark mode"
            >
              <Ionicons
                name={state.themeMode === 'dark' ? 'sunny-outline' : 'moon-outline'}
                size={18}
                color={colors.text}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Active Screen */}
        <View style={styles.screenArea}>
          {activeTab === 'home' && (
            <HomeScreen
              onNavigate={setActiveTab}
              onQuickAddEvent={openAddEvent}
              onQuickAddTask={openAddTask}
              onQuickAddExpense={openAddExpense}
              onEditEvent={openEditEvent}
              onEditTask={openEditTask}
              onOpenFestivals={() => setFestModalOpen(true)}
            />
          )}
          {activeTab === 'schedule' && (
            <ScheduleScreen
              onAddEvent={openAddEvent}
              onEditEvent={openEditEvent}
            />
          )}
          {activeTab === 'tasks' && (
            <TasksScreen
              onAddTask={openAddTask}
              onEditTask={openEditTask}
            />
          )}
          {activeTab === 'budget' && (
            <BudgetScreen
              onAddExpense={openAddExpense}
              onEditExpense={openEditExpense}
              onEditFestival={() => setFestModalOpen(true)}
            />
          )}
        </View>

        {/* Bottom Navigation */}
        <BottomTabs activeTab={activeTab} onSelect={setActiveTab} />
      </View>

      {/* Modals */}
      <FestivalModal
        visible={festModalOpen}
        onClose={() => setFestModalOpen(false)}
      />
      <EventModal
        visible={eventModalOpen}
        editingEvent={editingEvent}
        onClose={() => setEventModalOpen(false)}
      />
      <TaskModal
        visible={taskModalOpen}
        editingTask={editingTask}
        onClose={() => setTaskModalOpen(false)}
      />
      <ExpenseModal
        visible={expenseModalOpen}
        editingExpense={editingExpense}
        onClose={() => setExpenseModalOpen(false)}
      />
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <PlanivaProvider>
        <PlanivaShell />
      </PlanivaProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  outer: {
    flex: 1,
    alignItems: 'center',
  },
  shell: {
    flex: 1,
    width: '100%',
    maxWidth: 540,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingBottom: 10,
    gap: 10,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoBadge: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandName: {
    fontSize: 19,
    fontWeight: '900',
    letterSpacing: -0.3,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 1,
  },
  festChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 6,
    maxWidth: 170,
  },
  festDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  festChipText: {
    fontSize: 12,
    fontWeight: '700',
    flexShrink: 1,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  screenArea: {
    flex: 1,
  },
});
