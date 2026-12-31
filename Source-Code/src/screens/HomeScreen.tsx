import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ProgressBar } from '../components/ProgressBar';
import { usePlaniva } from '../store';
import { EVENT_CATEGORY_META, PRIORITY_META } from '../theme';
import { FestEvent, FestTask, TabKey } from '../types';
import {
  formatCountdownLabel,
  formatCurrency,
  formatShortDate,
} from '../utils';

interface HomeScreenProps {
  onNavigate: (tab: TabKey) => void;
  onQuickAddEvent: () => void;
  onQuickAddTask: () => void;
  onQuickAddExpense: () => void;
  onEditEvent: (event: FestEvent) => void;
  onEditTask: (task: FestTask) => void;
  onOpenFestivals: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onNavigate,
  onQuickAddEvent,
  onQuickAddTask,
  onQuickAddExpense,
  onEditEvent,
  onEditTask,
  onOpenFestivals,
}) => {
  const {
    state,
    colors,
    activeFestival,
    festivalEvents,
    festivalTasks,
    totalSpent,
    completedTasksCount,
    toggleTaskDone,
    toggleEventSaved,
  } = usePlaniva();

  const accent = activeFestival.accentColor || colors.primary;
  const countdown = formatCountdownLabel(activeFestival.date);
  const taskProgress =
    festivalTasks.length > 0 ? completedTasksCount / festivalTasks.length : 0;
  const budgetProgress =
    activeFestival.budgetLimit > 0 ? totalSpent / activeFestival.budgetLimit : 0;
  const remainingBudget = activeFestival.budgetLimit - totalSpent;
  const overBudget = remainingBudget < 0;

  const previewEvents = festivalEvents.slice(0, 3);
  const previewTasks = festivalTasks.filter((t) => !t.done).slice(0, 3);

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.content}
    >
      {/* Hero Festival Card */}
      <View style={[styles.heroCard, { backgroundColor: accent }]}>
        <View style={styles.heroBubbleLg} />
        <View style={styles.heroBubbleSm} />

        <View style={styles.heroTopRow}>
          <View style={styles.heroPill}>
            <Ionicons name="sparkles" size={12} color="#FFFFFF" />
            <Text style={styles.heroPillText}>ACTIVE FEST</Text>
          </View>
          <TouchableOpacity
            onPress={onOpenFestivals}
            activeOpacity={0.8}
            style={styles.heroSwitchBtn}
          >
            <Text style={styles.heroSwitchText}>Switch / Edit</Text>
            <Ionicons name="chevron-forward" size={13} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        <View style={styles.heroMain}>
          <View style={styles.heroTextCol}>
            <Text style={styles.heroTitle}>{activeFestival.name}</Text>
            <Text style={styles.heroSubtitle} numberOfLines={1}>
              {activeFestival.tagline}
            </Text>
            <View style={styles.heroMetaRow}>
              <Ionicons
                name="calendar-outline"
                size={13}
                color="rgba(255,255,255,0.9)"
              />
              <Text style={styles.heroMetaText}>
                {formatShortDate(activeFestival.date)}
              </Text>
            </View>
            <View style={styles.heroMetaRow}>
              <Ionicons
                name="location-outline"
                size={13}
                color="rgba(255,255,255,0.9)"
              />
              <Text style={styles.heroMetaText} numberOfLines={1}>
                {activeFestival.campus}
              </Text>
            </View>
          </View>

          <View style={styles.countdownBox}>
            <Text style={styles.countdownValue}>{countdown.value}</Text>
            <Text style={styles.countdownCaption}>{countdown.caption}</Text>
          </View>
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.quickRow}>
        <TouchableOpacity
          activeOpacity={0.82}
          onPress={onQuickAddEvent}
          style={[
            styles.quickBtn,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={[styles.quickIcon, { backgroundColor: `${accent}1A` }]}>
            <Ionicons name="calendar-outline" size={18} color={accent} />
          </View>
          <Text style={[styles.quickLabel, { color: colors.text }]}>
            + Event
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.82}
          onPress={onQuickAddTask}
          style={[
            styles.quickBtn,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View
            style={[
              styles.quickIcon,
              { backgroundColor: colors.successSoft },
            ]}
          >
            <Ionicons
              name="checkmark-done-outline"
              size={18}
              color={colors.success}
            />
          </View>
          <Text style={[styles.quickLabel, { color: colors.text }]}>
            + Task
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.82}
          onPress={onQuickAddExpense}
          style={[
            styles.quickBtn,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View
            style={[
              styles.quickIcon,
              { backgroundColor: colors.warningSoft },
            ]}
          >
            <Ionicons name="wallet-outline" size={18} color={colors.warning} />
          </View>
          <Text style={[styles.quickLabel, { color: colors.text }]}>
            + Expense
          </Text>
        </TouchableOpacity>
      </View>

      {/* Snapshot Stats Grid */}
      <View style={styles.statsGrid}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => onNavigate('schedule')}
          style={[
            styles.statCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.statLabel, { color: colors.textSoft }]}>
            EVENTS
          </Text>
          <Text style={[styles.statBig, { color: colors.text }]}>
            {festivalEvents.length}
          </Text>
          <Text style={[styles.statSub, { color: colors.textMuted }]}>
            {festivalEvents.filter((e) => e.saved).length} starred
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => onNavigate('tasks')}
          style={[
            styles.statCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.statLabel, { color: colors.textSoft }]}>
            TASKS DONE
          </Text>
          <Text style={[styles.statBig, { color: colors.text }]}>
            {completedTasksCount}/{festivalTasks.length}
          </Text>
          <View style={styles.statProgress}>
            <ProgressBar
              progress={taskProgress}
              trackColor={colors.surfaceAlt}
              fillColor={colors.success}
              height={6}
            />
          </View>
        </TouchableOpacity>
      </View>

      {/* Budget Summary Strip */}
      <TouchableOpacity
        activeOpacity={0.88}
        onPress={() => onNavigate('budget')}
        style={[
          styles.budgetCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.budgetHeader}>
          <View>
            <Text style={[styles.statLabel, { color: colors.textSoft }]}>
              BUDGET OVERVIEW
            </Text>
            <Text style={[styles.budgetMain, { color: colors.text }]}>
              {formatCurrency(totalSpent, activeFestival.currency)}{' '}
              <Text style={[styles.budgetOf, { color: colors.textSoft }]}>
                of {formatCurrency(activeFestival.budgetLimit, activeFestival.currency)}
              </Text>
            </Text>
          </View>
          <View
            style={[
              styles.budgetPill,
              {
                backgroundColor: overBudget
                  ? colors.dangerSoft
                  : colors.successSoft,
              },
            ]}
          >
            <Text
              style={{
                fontSize: 11,
                fontWeight: '700',
                color: overBudget ? colors.danger : colors.success,
              }}
            >
              {overBudget
                ? `${formatCurrency(Math.abs(remainingBudget), activeFestival.currency)} over`
                : `${formatCurrency(remainingBudget, activeFestival.currency)} left`}
            </Text>
          </View>
        </View>
        <ProgressBar
          progress={budgetProgress}
          trackColor={colors.surfaceAlt}
          fillColor={overBudget ? colors.danger : accent}
          height={8}
        />
      </TouchableOpacity>

      {/* Upcoming Schedule Preview */}
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Coming Up Next
        </Text>
        <TouchableOpacity onPress={() => onNavigate('schedule')}>
          <Text style={[styles.seeAll, { color: accent }]}>See all</Text>
        </TouchableOpacity>
      </View>

      {previewEvents.length === 0 ? (
        <View
          style={[
            styles.emptyInline,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.emptyInlineText, { color: colors.textMuted }]}>
            No events planned yet. Tap + Event to start your lineup.
          </Text>
        </View>
      ) : (
        <View style={styles.listGap}>
          {previewEvents.map((ev) => {
            const meta = EVENT_CATEGORY_META[ev.category];
            const chipBg =
              state.themeMode === 'dark' ? meta.bgDark : meta.bgLight;
            return (
              <TouchableOpacity
                key={ev.id}
                activeOpacity={0.85}
                onPress={() => onEditEvent(ev)}
                style={[
                  styles.eventCard,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ]}
              >
                <View style={[styles.eventIcon, { backgroundColor: chipBg }]}>
                  <Ionicons
                    name={
                      meta.icon as React.ComponentProps<typeof Ionicons>['name']
                    }
                    size={18}
                    color={meta.color}
                  />
                </View>
                <View style={styles.eventInfo}>
                  <Text
                    style={[styles.eventTitle, { color: colors.text }]}
                    numberOfLines={1}
                  >
                    {ev.title}
                  </Text>
                  <Text
                    style={[styles.eventMeta, { color: colors.textMuted }]}
                    numberOfLines={1}
                  >
                    {ev.day} • {ev.time} • {ev.venue}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => toggleEventSaved(ev.id)}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Ionicons
                    name={ev.saved ? 'star' : 'star-outline'}
                    size={19}
                    color={ev.saved ? colors.warning : colors.textSoft}
                  />
                </TouchableOpacity>
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      {/* Priority Tasks Preview */}
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Up Next on Checklist
        </Text>
        <TouchableOpacity onPress={() => onNavigate('tasks')}>
          <Text style={[styles.seeAll, { color: accent }]}>See all</Text>
        </TouchableOpacity>
      </View>

      {previewTasks.length === 0 ? (
        <View
          style={[
            styles.emptyInline,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.emptyInlineText, { color: colors.success }]}>
            All tasks complete! Your team is fest-ready.
          </Text>
        </View>
      ) : (
        <View style={styles.listGap}>
          {previewTasks.map((task) => {
            const pMeta = PRIORITY_META[task.priority];
            const pBg =
              state.themeMode === 'dark' ? pMeta.bgDark : pMeta.bgLight;
            return (
              <TouchableOpacity
                key={task.id}
                activeOpacity={0.85}
                onPress={() => onEditTask(task)}
                style={[
                  styles.taskCard,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ]}
              >
                <TouchableOpacity
                  onPress={() => toggleTaskDone(task.id)}
                  style={[
                    styles.checkCircle,
                    { borderColor: colors.border },
                  ]}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  {task.done && (
                    <Ionicons
                      name="checkmark"
                      size={14}
                      color={colors.success}
                    />
                  )}
                </TouchableOpacity>
                <View style={styles.taskInfo}>
                  <Text
                    style={[styles.taskTitle, { color: colors.text }]}
                    numberOfLines={1}
                  >
                    {task.title}
                  </Text>
                  <Text style={[styles.eventMeta, { color: colors.textSoft }]}>
                    {task.assignee} • {task.dueLabel}
                  </Text>
                </View>
                <View style={[styles.priorityTag, { backgroundColor: pBg }]}>
                  <Text
                    style={{
                      fontSize: 10,
                      fontWeight: '700',
                      color: pMeta.color,
                    }}
                  >
                    {task.priority}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 18,
    paddingTop: 6,
    paddingBottom: 28,
    gap: 14,
  },
  heroCard: {
    borderRadius: 24,
    padding: 20,
    overflow: 'hidden',
    position: 'relative',
  },
  heroBubbleLg: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255,255,255,0.12)',
    top: -45,
    right: -35,
  },
  heroBubbleSm: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.1)',
    bottom: -24,
    left: 20,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  heroPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  heroPillText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  heroSwitchBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingVertical: 3,
  },
  heroSwitchText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  heroMain: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 12,
  },
  heroTextCol: {
    flex: 1,
    gap: 4,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  heroSubtitle: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 13,
    marginBottom: 4,
  },
  heroMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  heroMetaText: {
    color: 'rgba(255,255,255,0.92)',
    fontSize: 12,
    fontWeight: '600',
  },
  countdownBox: {
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
    alignItems: 'center',
    minWidth: 82,
  },
  countdownValue: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '900',
  },
  countdownCaption: {
    color: 'rgba(255,255,255,0.92)',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 1,
  },
  quickRow: {
    flexDirection: 'row',
    gap: 10,
  },
  quickBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 11,
    paddingHorizontal: 8,
    borderRadius: 16,
    borderWidth: 1,
  },
  quickIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  statCard: {
    flex: 1,
    borderRadius: 18,
    borderWidth: 1,
    padding: 15,
    gap: 4,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  statBig: {
    fontSize: 26,
    fontWeight: '800',
    marginTop: 2,
  },
  statSub: {
    fontSize: 12,
    fontWeight: '500',
  },
  statProgress: {
    marginTop: 6,
  },
  budgetCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  budgetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  budgetMain: {
    fontSize: 20,
    fontWeight: '800',
    marginTop: 2,
  },
  budgetOf: {
    fontSize: 13,
    fontWeight: '600',
  },
  budgetPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  seeAll: {
    fontSize: 13,
    fontWeight: '700',
  },
  listGap: {
    gap: 9,
  },
  eventCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 16,
    padding: 13,
    gap: 12,
  },
  eventIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eventInfo: {
    flex: 1,
    gap: 2,
  },
  eventTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  eventMeta: {
    fontSize: 12,
  },
  taskCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 16,
    padding: 13,
    gap: 12,
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskInfo: {
    flex: 1,
    gap: 2,
  },
  taskTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  priorityTag: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  emptyInline: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
  },
  emptyInlineText: {
    fontSize: 13,
    textAlign: 'center',
  },
});
