import React, { useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { usePlaniva } from '../store';
import {
  FESTIVAL_CATEGORY_META,
  MILESTONE_STATUS_META,
  PRIORITY_META,
} from '../theme';
import { Festival, FestTask, Milestone } from '../types';
import {
  formatDateRange,
  formatShortDate,
  getDeadlineBadge,
} from '../utils';

interface CalendarScreenProps {
  onBack: () => void;
  onOpenFestivalDetails: (festival: Festival) => void;
  onAddTask: () => void;
  onEditTask: (task: FestTask) => void;
  onEditMilestone: (milestone: Milestone) => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function toISO(year: number, monthIndex: number, day: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(
    day
  ).padStart(2, '0')}`;
}

function getTodayISO(): string {
  const now = new Date();
  return toISO(now.getFullYear(), now.getMonth(), now.getDate());
}

function isDateInRange(iso: string, start: string, end: string): boolean {
  const safeEnd = end && end >= start ? end : start;
  return iso >= start && iso <= safeEnd;
}

function formatReadableDay(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(y, (m || 1) - 1, d || 1);
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export const CalendarScreen: React.FC<CalendarScreenProps> = ({
  onBack,
  onOpenFestivalDetails,
  onAddTask,
  onEditTask,
  onEditMilestone,
}) => {
  const insets = useSafeAreaInsets();
  const {
    state,
    colors,
    activeFestival,
    toggleTaskDone,
    cycleMilestoneStatus,
  } = usePlaniva();
  const accent = activeFestival.accentColor || colors.primary;

  const todayISO = useMemo(() => getTodayISO(), []);
  const nowDate = useMemo(() => new Date(), []);

  const [viewYear, setViewYear] = useState(nowDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(nowDate.getMonth());
  const [selectedISO, setSelectedISO] = useState(todayISO);

  const monthLabel = useMemo(() => {
    const d = new Date(viewYear, viewMonth, 1);
    return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  }, [viewYear, viewMonth]);

  const calendarCells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<{ iso: string | null; day: number | null }> = [];
    for (let i = 0; i < firstDay; i += 1) {
      cells.push({ iso: null, day: null });
    }
    for (let d = 1; d <= daysInMonth; d += 1) {
      cells.push({ iso: toISO(viewYear, viewMonth, d), day: d });
    }
    while (cells.length % 7 !== 0) {
      cells.push({ iso: null, day: null });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const dayMarkers = useMemo(() => {
    const map = new Map<
      string,
      { festColor: string | null; hasTask: boolean; hasMilestone: boolean }
    >();

    const ensure = (iso: string) => {
      let entry = map.get(iso);
      if (!entry) {
        entry = { festColor: null, hasTask: false, hasMilestone: false };
        map.set(iso, entry);
      }
      return entry;
    };

    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    for (let d = 1; d <= daysInMonth; d += 1) {
      const iso = toISO(viewYear, viewMonth, d);
      for (const fest of state.festivals) {
        if (isDateInRange(iso, fest.date, fest.endDate)) {
          ensure(iso).festColor = fest.accentColor;
        }
      }
    }

    const prefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-`;
    for (const task of state.tasks) {
      if (task.dueDate && task.dueDate.startsWith(prefix)) {
        ensure(task.dueDate).hasTask = true;
      }
    }
    for (const ms of state.milestones) {
      if (ms.targetDate && ms.targetDate.startsWith(prefix)) {
        ensure(ms.targetDate).hasMilestone = true;
      }
    }

    return map;
  }, [state.festivals, state.tasks, state.milestones, viewYear, viewMonth]);

  const selectedFestivals = useMemo(
    () =>
      state.festivals.filter((f) =>
        isDateInRange(selectedISO, f.date, f.endDate)
      ),
    [state.festivals, selectedISO]
  );

  const selectedTasks = useMemo(
    () => state.tasks.filter((t) => t.dueDate === selectedISO),
    [state.tasks, selectedISO]
  );

  const selectedMilestones = useMemo(
    () => state.milestones.filter((m) => m.targetDate === selectedISO),
    [state.milestones, selectedISO]
  );

  const monthAgenda = useMemo(() => {
    const prefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-`;
    type Entry =
      | { kind: 'festival'; date: string; id: string; festival: Festival }
      | { kind: 'task'; date: string; id: string; task: FestTask }
      | { kind: 'milestone'; date: string; id: string; milestone: Milestone };

    const entries: Entry[] = [];
    state.festivals.forEach((f) => {
      if (f.date.startsWith(prefix)) {
        entries.push({ kind: 'festival', date: f.date, id: `f_${f.id}`, festival: f });
      }
    });
    state.tasks.forEach((t) => {
      if (t.dueDate && t.dueDate.startsWith(prefix)) {
        entries.push({ kind: 'task', date: t.dueDate, id: `t_${t.id}`, task: t });
      }
    });
    state.milestones.forEach((m) => {
      if (m.targetDate && m.targetDate.startsWith(prefix)) {
        entries.push({
          kind: 'milestone',
          date: m.targetDate,
          id: `m_${m.id}`,
          milestone: m,
        });
      }
    });
    return entries.sort((a, b) => a.date.localeCompare(b.date));
  }, [state.festivals, state.tasks, state.milestones, viewYear, viewMonth]);

  const festivalMap = useMemo(() => {
    const map = new Map<string, { name: string; color: string }>();
    state.festivals.forEach((f) =>
      map.set(f.id, { name: f.name, color: f.accentColor })
    );
    return map;
  }, [state.festivals]);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const jumpToday = () => {
    const now = new Date();
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    setSelectedISO(todayISO);
  };

  const jumpToDate = (iso: string) => {
    const [y, m] = iso.split('-').map(Number);
    if (y && m) {
      setViewYear(y);
      setViewMonth(m - 1);
    }
    setSelectedISO(iso);
  };

  const totalSelectedCount =
    selectedFestivals.length + selectedTasks.length + selectedMilestones.length;

  return (
    <View style={[styles.outer, { backgroundColor: colors.background }]}>
      <View style={styles.shell}>
        {/* Header Bar */}
        <View
          style={[
            styles.header,
            { paddingTop: Math.max(insets.top + 8, 16) },
          ]}
        >
          <TouchableOpacity
            onPress={onBack}
            activeOpacity={0.82}
            style={[
              styles.backBtn,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
            accessibilityLabel="Back"
          >
            <Ionicons name="arrow-back" size={19} color={colors.text} />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={[styles.headerTitle, { color: colors.text }]}>
              Calendar
            </Text>
            <Text style={[styles.headerSub, { color: colors.textSoft }]}>
              Festivals, tasks & deadlines
            </Text>
          </View>
          <TouchableOpacity
            onPress={jumpToday}
            activeOpacity={0.82}
            style={[
              styles.todayBtn,
              { backgroundColor: `${accent}18` },
            ]}
          >
            <Text style={[styles.todayBtnText, { color: accent }]}>Today</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.content,
            { paddingBottom: Math.max(insets.bottom + 24, 32) },
          ]}
        >
          {/* Monthly Calendar Card */}
          <View
            style={[
              styles.calCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.monthBar}>
              <TouchableOpacity
                onPress={goPrevMonth}
                style={[
                  styles.navArrow,
                  { backgroundColor: colors.surfaceAlt },
                ]}
                accessibilityLabel="Previous month"
              >
                <Ionicons name="chevron-back" size={18} color={colors.text} />
              </TouchableOpacity>
              <Text style={[styles.monthTitle, { color: colors.text }]}>
                {monthLabel}
              </Text>
              <TouchableOpacity
                onPress={goNextMonth}
                style={[
                  styles.navArrow,
                  { backgroundColor: colors.surfaceAlt },
                ]}
                accessibilityLabel="Next month"
              >
                <Ionicons
                  name="chevron-forward"
                  size={18}
                  color={colors.text}
                />
              </TouchableOpacity>
            </View>

            {/* Weekday Header */}
            <View style={styles.weekRow}>
              {WEEKDAYS.map((day) => (
                <Text
                  key={day}
                  style={[styles.weekLabel, { color: colors.textSoft }]}
                >
                  {day}
                </Text>
              ))}
            </View>

            {/* Day Grid */}
            <View style={styles.grid}>
              {calendarCells.map((cell, idx) => {
                if (!cell.iso || cell.day === null) {
                  return <View key={`empty_${idx}`} style={styles.dayCell} />;
                }
                const iso = cell.iso;
                const isToday = iso === todayISO;
                const isSelected = iso === selectedISO;
                const marker = dayMarkers.get(iso);

                return (
                  <TouchableOpacity
                    key={iso}
                    activeOpacity={0.78}
                    onPress={() => setSelectedISO(iso)}
                    style={[
                      styles.dayCell,
                      isToday &&
                        !isSelected && {
                          borderColor: accent,
                          borderWidth: 1.5,
                        },
                      isSelected && { backgroundColor: accent },
                    ]}
                  >
                    <Text
                      style={[
                        styles.dayNum,
                        {
                          color: isSelected
                            ? '#FFFFFF'
                            : isToday
                            ? accent
                            : colors.text,
                          fontWeight: isSelected || isToday ? '800' : '600',
                        },
                      ]}
                    >
                      {cell.day}
                    </Text>
                    <View style={styles.dotRow}>
                      {marker?.festColor && (
                        <View
                          style={[
                            styles.dot,
                            {
                              backgroundColor: isSelected
                                ? '#FFFFFF'
                                : marker.festColor,
                            },
                          ]}
                        />
                      )}
                      {marker?.hasTask && (
                        <View
                          style={[
                            styles.dot,
                            {
                              backgroundColor: isSelected
                                ? '#FDE047'
                                : colors.warning,
                            },
                          ]}
                        />
                      )}
                      {marker?.hasMilestone && (
                        <View
                          style={[
                            styles.dot,
                            {
                              backgroundColor: isSelected
                                ? '#6EE7B7'
                                : colors.success,
                            },
                          ]}
                        />
                      )}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Legend */}
            <View
              style={[styles.legendRow, { borderTopColor: colors.border }]}
            >
              <View style={styles.legendItem}>
                <View style={[styles.dot, { backgroundColor: accent }]} />
                <Text style={[styles.legendText, { color: colors.textMuted }]}>
                  Festival
                </Text>
              </View>
              <View style={styles.legendItem}>
                <View
                  style={[styles.dot, { backgroundColor: colors.warning }]}
                />
                <Text style={[styles.legendText, { color: colors.textMuted }]}>
                  Task Deadline
                </Text>
              </View>
              <View style={styles.legendItem}>
                <View
                  style={[styles.dot, { backgroundColor: colors.success }]}
                />
                <Text style={[styles.legendText, { color: colors.textMuted }]}>
                  Milestone
                </Text>
              </View>
            </View>
          </View>

          {/* Selected Date Agenda */}
          <View style={styles.sectionHeader}>
            <View>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                {formatReadableDay(selectedISO)}
              </Text>
              <Text style={[styles.sectionSub, { color: colors.textSoft }]}>
                {totalSelectedCount === 0
                  ? 'No festivals, tasks, or milestones'
                  : `${totalSelectedCount} scheduled ${
                      totalSelectedCount === 1 ? 'item' : 'items'
                    }`}
              </Text>
            </View>
            <TouchableOpacity
              onPress={onAddTask}
              activeOpacity={0.82}
              style={[styles.addBtn, { backgroundColor: accent }]}
            >
              <Ionicons name="add" size={16} color="#FFFFFF" />
              <Text style={styles.addBtnText}>Task</Text>
            </TouchableOpacity>
          </View>

          {totalSelectedCount === 0 ? (
            <View
              style={[
                styles.emptyCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Ionicons
                name="calendar-clear-outline"
                size={24}
                color={colors.textSoft}
              />
              <Text style={[styles.emptyText, { color: colors.textMuted }]}>
                This day is clear! Tap a marked date to inspect deadlines.
              </Text>
            </View>
          ) : (
            <View style={styles.listGap}>
              {selectedFestivals.map((fest) => {
                const cMeta = FESTIVAL_CATEGORY_META[fest.category];
                return (
                  <TouchableOpacity
                    key={fest.id}
                    activeOpacity={0.85}
                    onPress={() => onOpenFestivalDetails(fest)}
                    style={[
                      styles.agendaCard,
                      {
                        backgroundColor: colors.surface,
                        borderColor: fest.accentColor,
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.agendaIcon,
                        { backgroundColor: fest.accentColor },
                      ]}
                    >
                      <Ionicons
                        name={
                          cMeta.icon as React.ComponentProps<
                            typeof Ionicons
                          >['name']
                        }
                        size={17}
                        color="#FFFFFF"
                      />
                    </View>
                    <View style={styles.agendaBody}>
                      <Text
                        style={[
                          styles.agendaKind,
                          { color: fest.accentColor },
                        ]}
                      >
                        FESTIVAL • {fest.category.toUpperCase()}
                      </Text>
                      <Text style={[styles.agendaTitle, { color: colors.text }]}>
                        {fest.name}
                      </Text>
                      <Text
                        style={[styles.agendaMeta, { color: colors.textMuted }]}
                      >
                        {formatDateRange(fest.date, fest.endDate)} •{' '}
                        {fest.campus}
                      </Text>
                    </View>
                    <Ionicons
                      name="chevron-forward"
                      size={18}
                      color={colors.textSoft}
                    />
                  </TouchableOpacity>
                );
              })}

              {selectedMilestones.map((ms) => {
                const sMeta = MILESTONE_STATUS_META[ms.status];
                const sBg =
                  state.themeMode === 'dark' ? sMeta.bgDark : sMeta.bgLight;
                const festInfo = festivalMap.get(ms.festivalId);
                return (
                  <TouchableOpacity
                    key={ms.id}
                    activeOpacity={0.85}
                    onPress={() => onEditMilestone(ms)}
                    style={[
                      styles.agendaCard,
                      {
                        backgroundColor: colors.surface,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <View style={[styles.agendaIcon, { backgroundColor: sBg }]}>
                      <Ionicons
                        name="flag-outline"
                        size={17}
                        color={sMeta.color}
                      />
                    </View>
                    <View style={styles.agendaBody}>
                      <Text style={[styles.agendaKind, { color: sMeta.color }]}>
                        MILESTONE {festInfo ? `• ${festInfo.name}` : ''}
                      </Text>
                      <Text style={[styles.agendaTitle, { color: colors.text }]}>
                        {ms.title}
                      </Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => cycleMilestoneStatus(ms.id)}
                      style={[styles.statusChip, { backgroundColor: sBg }]}
                    >
                      <Text
                        style={[styles.statusText, { color: sMeta.color }]}
                      >
                        {ms.status}
                      </Text>
                    </TouchableOpacity>
                  </TouchableOpacity>
                );
              })}

              {selectedTasks.map((task) => {
                const pMeta = PRIORITY_META[task.priority];
                const badge = getDeadlineBadge(
                  task.dueDate,
                  task.dueLabel,
                  task.done
                );
                const festInfo = festivalMap.get(task.festivalId);
                return (
                  <TouchableOpacity
                    key={task.id}
                    activeOpacity={0.85}
                    onPress={() => onEditTask(task)}
                    style={[
                      styles.agendaCard,
                      {
                        backgroundColor: colors.surface,
                        borderColor: colors.border,
                        opacity: task.done ? 0.72 : 1,
                      },
                    ]}
                  >
                    <TouchableOpacity
                      onPress={() => toggleTaskDone(task.id)}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      style={[
                        styles.checkbox,
                        task.done
                          ? {
                              backgroundColor: colors.success,
                              borderColor: colors.success,
                            }
                          : { borderColor: colors.textSoft },
                      ]}
                    >
                      {task.done && (
                        <Ionicons name="checkmark" size={14} color="#FFFFFF" />
                      )}
                    </TouchableOpacity>
                    <View style={styles.agendaBody}>
                      <Text
                        style={[
                          styles.agendaKind,
                          { color: pMeta.color },
                        ]}
                      >
                        TASK DEADLINE {festInfo ? `• ${festInfo.name}` : ''}
                      </Text>
                      <Text
                        style={[
                          styles.agendaTitle,
                          {
                            color: task.done ? colors.textSoft : colors.text,
                            textDecorationLine: task.done
                              ? 'line-through'
                              : 'none',
                          },
                        ]}
                      >
                        {task.title}
                      </Text>
                      <Text
                        style={[styles.agendaMeta, { color: colors.textMuted }]}
                      >
                        {badge.text} • {task.assignee}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          {/* Monthly Overview List */}
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              All in {monthLabel}
            </Text>
            <Text style={[styles.sectionSub, { color: colors.textSoft }]}>
              {monthAgenda.length} items
            </Text>
          </View>

          {monthAgenda.length === 0 ? (
            <View
              style={[
                styles.emptyCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.emptyText, { color: colors.textMuted }]}>
                No dates scheduled in {monthLabel}.
              </Text>
            </View>
          ) : (
            <View style={styles.listGap}>
              {monthAgenda.map((entry) => {
                const label =
                  entry.kind === 'festival'
                    ? entry.festival.name
                    : entry.kind === 'milestone'
                    ? entry.milestone.title
                    : entry.task.title;
                const dotColor =
                  entry.kind === 'festival'
                    ? entry.festival.accentColor
                    : entry.kind === 'milestone'
                    ? colors.success
                    : colors.warning;
                const kindLabel =
                  entry.kind === 'festival'
                    ? 'Festival'
                    : entry.kind === 'milestone'
                    ? entry.milestone.status
                    : entry.task.done
                    ? 'Done'
                    : 'Deadline';

                return (
                  <TouchableOpacity
                    key={entry.id}
                    activeOpacity={0.82}
                    onPress={() => jumpToDate(entry.date)}
                    style={[
                      styles.monthItem,
                      {
                        backgroundColor: colors.surface,
                        borderColor:
                          entry.date === selectedISO ? accent : colors.border,
                      },
                    ]}
                  >
                    <View
                      style={[styles.dotLarge, { backgroundColor: dotColor }]}
                    />
                    <View style={styles.agendaBody}>
                      <Text
                        style={[styles.monthItemTitle, { color: colors.text }]}
                        numberOfLines={1}
                      >
                        {label}
                      </Text>
                      <Text
                        style={[
                          styles.agendaMeta,
                          { color: colors.textSoft },
                        ]}
                      >
                        {formatShortDate(entry.date)}
                      </Text>
                    </View>
                    <Text
                      style={[styles.monthItemKind, { color: dotColor }]}
                    >
                      {kindLabel}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </ScrollView>
      </View>
    </View>
  );
};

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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingBottom: 10,
    gap: 10,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
  },
  headerSub: {
    fontSize: 11,
  },
  todayBtn: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 999,
  },
  todayBtnText: {
    fontSize: 12,
    fontWeight: '800',
  },
  content: {
    paddingHorizontal: 18,
    paddingTop: 4,
    gap: 13,
  },
  calCard: {
    borderWidth: 1,
    borderRadius: 22,
    padding: 15,
    gap: 10,
  },
  monthBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  navArrow: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  weekRow: {
    flexDirection: 'row',
  },
  weekLabel: {
    flex: 1,
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '700',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.2857%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    gap: 3,
  },
  dayNum: {
    fontSize: 13,
  },
  dotRow: {
    flexDirection: 'row',
    gap: 3,
    height: 6,
    alignItems: 'center',
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  dotLarge: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    borderTopWidth: 1,
    paddingTop: 10,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  legendText: {
    fontSize: 11,
    fontWeight: '600',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  sectionSub: {
    fontSize: 12,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  addBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  emptyCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
    gap: 6,
  },
  emptyText: {
    fontSize: 13,
    textAlign: 'center',
  },
  listGap: {
    gap: 9,
  },
  agendaCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 16,
    padding: 13,
    gap: 11,
  },
  agendaIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  agendaBody: {
    flex: 1,
    gap: 2,
  },
  agendaKind: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  agendaTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  agendaMeta: {
    fontSize: 11,
    fontWeight: '600',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusChip: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '800',
  },
  monthItem: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 13,
    paddingVertical: 11,
    gap: 10,
  },
  monthItemTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  monthItemKind: {
    fontSize: 11,
    fontWeight: '800',
  },
});
