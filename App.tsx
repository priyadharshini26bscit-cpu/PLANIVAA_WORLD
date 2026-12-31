import { useCallback, useEffect, useMemo, useState } from 'react';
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
import { AuthProvider, useAuth } from './src/auth/AuthContext';
import { ActivitiesHubModal } from './src/components/ActivitiesHubModal';
import { BottomTabs } from './src/components/BottomTabs';
import { ConfirmDialog } from './src/components/ConfirmDialog';
import { ErrorBoundary } from './src/components/ErrorBoundary';
import { EventModal } from './src/components/EventModal';
import { ExpenseModal } from './src/components/ExpenseModal';
import { FavoritesModal } from './src/components/FavoritesModal';
import { FestivalInfoModal } from './src/components/FestivalInfoModal';
import { FestivalModal } from './src/components/FestivalModal';
import { MilestoneModal } from './src/components/MilestoneModal';
import { NotificationsModal } from './src/components/NotificationsModal';
import { PlanivaLogo } from './src/components/PlanivaLogo';
import { ProgressReportModal } from './src/components/ProgressReportModal';
import { buildSmartAlerts } from './src/notifications';
import { TaskModal } from './src/components/TaskModal';
import { AuthScreen } from './src/screens/AuthScreen';
import { BudgetScreen } from './src/screens/BudgetScreen';
import { CalendarScreen } from './src/screens/CalendarScreen';
import { DashboardScreen } from './src/screens/DashboardScreen';
import { FestivalDetailsScreen } from './src/screens/FestivalDetailsScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { ScheduleScreen } from './src/screens/ScheduleScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { TasksScreen } from './src/screens/TasksScreen';
import { PlanivaProvider, usePlaniva } from './src/store';
import {
  Expense,
  Festival,
  FestivalCategory,
  FestEvent,
  FestTask,
  Milestone,
  TabKey,
} from './src/types';

function PlanivaShell() {
  const insets = useSafeAreaInsets();
  const {
    state,
    colors,
    activeFestival,
    favoriteFestivals,
    toggleTheme,
    deleteFestival,
  } = usePlaniva();
  const { user, authHydrated } = useAuth();
  const accent = activeFestival.accentColor || colors.primary;

  const [activeTab, setActiveTab] = useState<TabKey>('home');
  const [selectedFestivalId, setSelectedFestivalId] = useState<string | null>(
    null
  );
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportScopeId, setReportScopeId] = useState<string | 'all'>('all');
  const [activitiesOpen, setActivitiesOpen] = useState(false);
  const [favoritesOpen, setFavoritesOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [festModalOpen, setFestModalOpen] = useState(false);
  const [festModalMode, setFestModalMode] = useState<'list' | 'create' | 'edit'>(
    'list'
  );
  const [editingFestivalId, setEditingFestivalId] = useState<
    string | undefined
  >(undefined);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [deleteTargetFestival, setDeleteTargetFestival] =
    useState<Festival | null>(null);
  const [infoModalOpen, setInfoModalOpen] = useState(false);
  const [infoTarget, setInfoTarget] = useState<{
    category?: FestivalCategory;
    name?: string;
  }>({});

  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<FestEvent | null>(null);

  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<FestTask | null>(null);

  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

  const [milestoneModalOpen, setMilestoneModalOpen] = useState(false);
  const [editingMilestone, setEditingMilestone] = useState<Milestone | null>(
    null
  );
  const [milestoneFestId, setMilestoneFestId] = useState<string | undefined>(
    undefined
  );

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

  const openAddMilestone = (festId?: string) => {
    setEditingMilestone(null);
    setMilestoneFestId(festId);
    setMilestoneModalOpen(true);
  };

  const openEditMilestone = (milestone: Milestone) => {
    setEditingMilestone(milestone);
    setMilestoneFestId(milestone.festivalId);
    setMilestoneModalOpen(true);
  };

  const openFestivalInfo = (festival?: Festival) => {
    if (festival) {
      setInfoTarget({ category: festival.category, name: festival.name });
    } else {
      setInfoTarget({});
    }
    setInfoModalOpen(true);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 2600);
    return () => clearTimeout(t);
  }, [toastMessage]);

  useEffect(() => {
    if (!user) {
      setActiveTab('home');
      setSelectedFestivalId(null);
      setCalendarOpen(false);
      setProfileOpen(false);
      setSettingsOpen(false);
      setReportOpen(false);
      setActivitiesOpen(false);
      setFavoritesOpen(false);
      setNotificationsOpen(false);
      setFestModalOpen(false);
      setInfoModalOpen(false);
      setEventModalOpen(false);
      setTaskModalOpen(false);
      setExpenseModalOpen(false);
      setMilestoneModalOpen(false);
      setDeleteTargetFestival(null);
    }
  }, [user]);

  const showToast = useCallback(
    (message: string) => {
      if (!state.settings.toastFeedbackEnabled) return;
      setToastMessage(message);
    },
    [state.settings.toastFeedbackEnabled]
  );

  const unreadAlertsCount = useMemo(
    () => buildSmartAlerts(state).filter((a) => !a.read).length,
    [state]
  );

  if (!state.hydrated || !authHydrated) {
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

  if (!user) {
    return (
      <>
        <StatusBar style={state.themeMode === 'dark' ? 'light' : 'dark'} />
        <AuthScreen />
      </>
    );
  }

  const userInitial = user.name.trim()[0]?.toUpperCase() ?? 'S';
  const detailsFestival = selectedFestivalId
    ? state.festivals.find((f) => f.id === selectedFestivalId) ?? null
    : null;

  const openFestivalModal = (
    mode: 'list' | 'create' | 'edit' = 'list',
    festivalId?: string
  ) => {
    setFestModalMode(mode);
    setEditingFestivalId(festivalId);
    setFestModalOpen(true);
  };

  const openReport = (scopeId: string | 'all' = 'all') => {
    setReportScopeId(scopeId);
    setReportOpen(true);
  };

  const requestDeleteFestival = (festival: Festival) => {
    if (state.festivals.length <= 1) {
      showToast('Keep at least one festival plan');
      return;
    }
    setDeleteTargetFestival(festival);
  };

  const confirmDeleteFestival = () => {
    if (!deleteTargetFestival) return;
    const targetName = deleteTargetFestival.name;
    const targetId = deleteTargetFestival.id;
    deleteFestival(targetId);
    setDeleteTargetFestival(null);
    if (selectedFestivalId === targetId) {
      setSelectedFestivalId(null);
    }
    showToast(`Deleted "${targetName}"`);
  };

  const getDeleteSummary = (fest: Festival): string => {
    const evCount = state.events.filter((e) => e.festivalId === fest.id).length;
    const tCount = state.tasks.filter((t) => t.festivalId === fest.id).length;
    const mCount = state.milestones.filter(
      (m) => m.festivalId === fest.id
    ).length;
    const expCount = state.expenses.filter(
      (x) => x.festivalId === fest.id
    ).length;
    return `This will permanently remove "${fest.name}" along with ${evCount} events, ${tCount} tasks, ${mCount} milestones, and ${expCount} expenses. This action cannot be undone.`;
  };

  const openFestivalDetails = (festival: Festival) => {
    setSelectedFestivalId(festival.id);
  };

  if (detailsFestival) {
    return (
      <View style={[styles.outer, { backgroundColor: colors.background }]}>
        <StatusBar style="light" />
        <FestivalDetailsScreen
          festival={detailsFestival}
          onBack={() => setSelectedFestivalId(null)}
          onNavigateTab={setActiveTab}
          onEditFestival={() => openFestivalModal('edit', detailsFestival.id)}
          onDeleteFestival={() => requestDeleteFestival(detailsFestival)}
          canDelete={state.festivals.length > 1}
          onAddEvent={openAddEvent}
          onEditEvent={openEditEvent}
          onAddMilestone={() => openAddMilestone(detailsFestival.id)}
          onEditMilestone={openEditMilestone}
          onOpenReport={() => openReport(detailsFestival.id)}
        />
        <ProgressReportModal
          visible={reportOpen}
          initialFestivalId={reportScopeId}
          onClose={() => setReportOpen(false)}
        />
        <FestivalModal
          visible={festModalOpen}
          initialMode={festModalMode}
          editingFestivalId={editingFestivalId}
          onRequestDelete={requestDeleteFestival}
          onSaved={showToast}
          onClose={() => setFestModalOpen(false)}
        />
        <EventModal
          visible={eventModalOpen}
          editingEvent={editingEvent}
          onClose={() => setEventModalOpen(false)}
        />
        <MilestoneModal
          visible={milestoneModalOpen}
          editingMilestone={editingMilestone}
          defaultFestivalId={milestoneFestId}
          onClose={() => setMilestoneModalOpen(false)}
        />
        <ConfirmDialog
          visible={Boolean(deleteTargetFestival)}
          title={
            deleteTargetFestival
              ? `Delete "${deleteTargetFestival.name}"?`
              : 'Delete Festival Plan?'
          }
          message={
            deleteTargetFestival ? getDeleteSummary(deleteTargetFestival) : ''
          }
          confirmLabel="Delete Plan"
          onConfirm={confirmDeleteFestival}
          onCancel={() => setDeleteTargetFestival(null)}
        />
        {toastMessage && (
          <View
            pointerEvents="none"
            style={[
              styles.toast,
              {
                backgroundColor: colors.text,
                bottom: Math.max(insets.bottom + 18, 22),
              },
            ]}
          >
            <Ionicons name="checkmark-circle" size={16} color="#34D399" />
            <Text style={[styles.toastText, { color: colors.background }]}>
              {toastMessage}
            </Text>
          </View>
        )}
      </View>
    );
  }

  if (calendarOpen) {
    return (
      <View style={[styles.outer, { backgroundColor: colors.background }]}>
        <StatusBar style={state.themeMode === 'dark' ? 'light' : 'dark'} />
        <CalendarScreen
          onBack={() => setCalendarOpen(false)}
          onOpenFestivalDetails={(fest) => {
            setCalendarOpen(false);
            openFestivalDetails(fest);
          }}
          onAddTask={openAddTask}
          onEditTask={openEditTask}
          onEditMilestone={openEditMilestone}
        />
        <TaskModal
          visible={taskModalOpen}
          editingTask={editingTask}
          onSaved={showToast}
          onClose={() => setTaskModalOpen(false)}
        />
        <MilestoneModal
          visible={milestoneModalOpen}
          editingMilestone={editingMilestone}
          defaultFestivalId={milestoneFestId}
          onClose={() => setMilestoneModalOpen(false)}
        />
        {toastMessage && (
          <View
            pointerEvents="none"
            style={[
              styles.toast,
              {
                backgroundColor: colors.text,
                bottom: Math.max(insets.bottom + 18, 22),
              },
            ]}
          >
            <Ionicons name="checkmark-circle" size={16} color="#34D399" />
            <Text style={[styles.toastText, { color: colors.background }]}>
              {toastMessage}
            </Text>
          </View>
        )}
      </View>
    );
  }

  if (settingsOpen) {
    return (
      <View style={[styles.outer, { backgroundColor: colors.background }]}>
        <StatusBar style={state.themeMode === 'dark' ? 'light' : 'dark'} />
        <SettingsScreen
          onBack={() => setSettingsOpen(false)}
          onOpenProfile={() => {
            setSettingsOpen(false);
            setProfileOpen(true);
          }}
          onNotify={showToast}
        />
        {toastMessage && (
          <View
            pointerEvents="none"
            style={[
              styles.toast,
              {
                backgroundColor: colors.text,
                bottom: Math.max(insets.bottom + 18, 22),
              },
            ]}
          >
            <Ionicons name="checkmark-circle" size={16} color="#34D399" />
            <Text style={[styles.toastText, { color: colors.background }]}>
              {toastMessage}
            </Text>
          </View>
        )}
      </View>
    );
  }

  if (profileOpen) {
    return (
      <View style={[styles.outer, { backgroundColor: colors.background }]}>
        <StatusBar style={state.themeMode === 'dark' ? 'light' : 'dark'} />
        <ProfileScreen
          onBack={() => setProfileOpen(false)}
          onOpenSettings={() => {
            setProfileOpen(false);
            setSettingsOpen(true);
          }}
          onSaved={showToast}
        />
        {toastMessage && (
          <View
            pointerEvents="none"
            style={[
              styles.toast,
              {
                backgroundColor: colors.text,
                bottom: Math.max(insets.bottom + 18, 22),
              },
            ]}
          >
            <Ionicons name="checkmark-circle" size={16} color="#34D399" />
            <Text style={[styles.toastText, { color: colors.background }]}>
              {toastMessage}
            </Text>
          </View>
        )}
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
            <PlanivaLogo
              accentColor={accent}
              textColor={colors.text}
              size="sm"
            />
          </View>

          <View style={styles.headerActions}>
            <TouchableOpacity
              onPress={() => setNotificationsOpen(true)}
              activeOpacity={0.8}
              style={[
                styles.iconBtn,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
              accessibilityLabel="Open reminders and notifications"
            >
              <Ionicons
                name="notifications-outline"
                size={18}
                color={unreadAlertsCount > 0 ? accent : colors.text}
              />
              {unreadAlertsCount > 0 && (
                <View
                  style={[styles.notifBadge, { backgroundColor: colors.danger }]}
                >
                  <Text style={styles.notifBadgeText}>
                    {unreadAlertsCount > 9 ? '9+' : unreadAlertsCount}
                  </Text>
                </View>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setFavoritesOpen(true)}
              activeOpacity={0.8}
              style={[
                styles.iconBtn,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
              accessibilityLabel="Open favorite festivals"
            >
              <Ionicons
                name={favoriteFestivals.length > 0 ? 'heart' : 'heart-outline'}
                size={17}
                color={
                  favoriteFestivals.length > 0 ? colors.danger : colors.text
                }
              />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setCalendarOpen(true)}
              activeOpacity={0.8}
              style={[
                styles.iconBtn,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
              accessibilityLabel="Open interactive calendar"
            >
              <Ionicons name="calendar-outline" size={17} color={colors.text} />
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

            <TouchableOpacity
              onPress={() => setProfileOpen(true)}
              activeOpacity={0.82}
              style={[
                styles.avatarBtn,
                { backgroundColor: accent },
              ]}
              accessibilityLabel="Open personal profile"
            >
              <Text style={styles.avatarBtnText}>{userInitial}</Text>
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
              onOpenFestivals={() => openFestivalModal('list')}
              onCreateFestival={() => openFestivalModal('create')}
              onEditActiveFestival={() =>
                openFestivalModal('edit', activeFestival.id)
              }
              onOpenFestivalInfo={openFestivalInfo}
              onOpenFestivalDetails={openFestivalDetails}
              onOpenActivities={() => setActivitiesOpen(true)}
              onOpenFavorites={() => setFavoritesOpen(true)}
              onOpenNotifications={() => setNotificationsOpen(true)}
              onNotify={showToast}
            />
          )}
          {activeTab === 'dashboard' && (
            <DashboardScreen
              onNavigate={setActiveTab}
              onOpenFestivals={() => openFestivalModal('create')}
              onEditFestival={(fest) => openFestivalModal('edit', fest.id)}
              onDeleteFestival={requestDeleteFestival}
              onAddEvent={openAddEvent}
              onEditEvent={openEditEvent}
              onAddTask={openAddTask}
              onEditTask={openEditTask}
              onOpenFestivalInfo={openFestivalInfo}
              onOpenFestivalDetails={openFestivalDetails}
              onOpenCalendar={() => setCalendarOpen(true)}
              onOpenReport={() => openReport('all')}
              onOpenActivities={() => setActivitiesOpen(true)}
              onAddMilestone={() => openAddMilestone()}
              onEditMilestone={openEditMilestone}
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
              onOpenCalendar={() => setCalendarOpen(true)}
              onOpenReport={() => openReport(activeFestival.id)}
            />
          )}
          {activeTab === 'budget' && (
            <BudgetScreen
              onAddExpense={openAddExpense}
              onEditExpense={openEditExpense}
              onEditFestival={() => openFestivalModal('edit')}
            />
          )}
        </View>

        {/* Bottom Navigation */}
        <BottomTabs activeTab={activeTab} onSelect={setActiveTab} />
      </View>

      {/* Modals */}
      <FestivalModal
        visible={festModalOpen}
        initialMode={festModalMode}
        editingFestivalId={editingFestivalId}
        onRequestDelete={requestDeleteFestival}
        onSaved={showToast}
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
        onSaved={showToast}
        onClose={() => setTaskModalOpen(false)}
      />
      <ExpenseModal
        visible={expenseModalOpen}
        editingExpense={editingExpense}
        onClose={() => setExpenseModalOpen(false)}
      />
      <FestivalInfoModal
        visible={infoModalOpen}
        initialCategory={infoTarget.category}
        festivalName={infoTarget.name}
        onClose={() => setInfoModalOpen(false)}
      />
      <MilestoneModal
        visible={milestoneModalOpen}
        editingMilestone={editingMilestone}
        defaultFestivalId={milestoneFestId}
        onClose={() => setMilestoneModalOpen(false)}
      />
      <ProgressReportModal
        visible={reportOpen}
        initialFestivalId={reportScopeId}
        onClose={() => setReportOpen(false)}
      />
      <ActivitiesHubModal
        visible={activitiesOpen}
        onNotify={showToast}
        onClose={() => setActivitiesOpen(false)}
      />
      <FavoritesModal
        visible={favoritesOpen}
        onOpenFestivalDetails={openFestivalDetails}
        onNotify={showToast}
        onClose={() => setFavoritesOpen(false)}
      />
      <NotificationsModal
        visible={notificationsOpen}
        onEditTask={openEditTask}
        onNotify={showToast}
        onClose={() => setNotificationsOpen(false)}
      />
      <ConfirmDialog
        visible={Boolean(deleteTargetFestival)}
        title={
          deleteTargetFestival
            ? `Delete "${deleteTargetFestival.name}"?`
            : 'Delete Festival Plan?'
        }
        message={
          deleteTargetFestival ? getDeleteSummary(deleteTargetFestival) : ''
        }
        confirmLabel="Delete Plan"
        onConfirm={confirmDeleteFestival}
        onCancel={() => setDeleteTargetFestival(null)}
      />
      {toastMessage && (
        <View
          pointerEvents="none"
          style={[
            styles.toast,
            {
              backgroundColor: colors.text,
              bottom: Math.max(insets.bottom + 76, 82),
            },
          ]}
        >
          <Ionicons name="checkmark-circle" size={16} color="#34D399" />
          <Text style={[styles.toastText, { color: colors.background }]}>
            {toastMessage}
          </Text>
        </View>
      )}
    </View>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <SafeAreaProvider>
        <PlanivaProvider>
          <AuthProvider>
            <PlanivaShell />
          </AuthProvider>
        </PlanivaProvider>
      </SafeAreaProvider>
    </ErrorBoundary>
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
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 1,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  notifBadge: {
    position: 'absolute',
    top: -3,
    right: -3,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    paddingHorizontal: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifBadgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
  },
  avatarBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  screenArea: {
    flex: 1,
  },
  toast: {
    position: 'absolute',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 999,
    maxWidth: '90%',
  },
  toastText: {
    fontSize: 12,
    fontWeight: '700',
  },
});
