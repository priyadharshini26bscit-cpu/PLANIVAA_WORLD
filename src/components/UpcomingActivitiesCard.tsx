import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { usePlaniva } from '../store';
import {
  EVENT_CATEGORY_META,
  MILESTONE_STATUS_META,
  PRIORITY_META,
} from '../theme';
import { FestEvent, FestTask, Milestone } from '../types';
import {
  formatShortDate,
  getDeadlineBadge,
  getDaysUntil,
} from '../utils';

interface UpcomingActivitiesCardProps {
  scope: 'active' | 'all';
  onEditEvent: (event: FestEvent) => void;
  onEditTask: (task: FestTask) => void;
  onEditMilestone?: (milestone: Milestone) => void;
  maxItems?: number;
}

type ActivityFilter = 'all' | 'tasks' | 'events' | 'milestones';

type ActivityItem =
  | {
      kind: 'task';
      id: string;
      sortTime: number;
      festivalName: string;
      festivalColor: string;
      dateText: string;
      urgencyTone: 'danger' | 'warning' | 'normal' | 'done';
      task: FestTask;
    }
  | {
      kind: 'event';
      id: string;
      sortTime: number;
      festivalName: string;
      festivalColor: string;
      dateText: string;
      event: FestEvent;
    }
  | {
      kind: 'milestone';
      id: string;
      sortTime: number;
      festivalName: string;
      festivalColor: string;
      dateText: string;
      milestone: Milestone;
    };

function isoToSortMs(dateStr?: string): number {
  if (!dateStr) return Number.MAX_SAFE_INTEGER;
  const days = getDaysUntil(dateStr);
  return Date.now() + days * 86400000;
}

export const UpcomingActivitiesCard: React.FC<UpcomingActivitiesCardProps> = ({
  scope,
  onEditEvent,
  onEditTask,
  onEditMilestone,
  maxItems = 8,
}) => {
  const {
    state,
    colors,
    activeFestival,
    toggleTaskDone,
    cycleMilestoneStatus,
  } = usePlaniva();
  const [filter, setFilter] = useState<ActivityFilter>('all');

  const festLookup = useMemo(() => {
    const map = new Map<string, { name: string; color: string; date: string }>();
    state.festivals.forEach((f) =>
      map.set(f.id, { name: f.name, color: f.accentColor, date: f.date })
    );
    return map;
  }, [state.festivals]);

  const { allItems, counts } = useMemo(() => {
    const matchScope = (festId: string) =>
      scope === 'all' || festId === activeFestival.id;

    const taskItems: ActivityItem[] = state.tasks
      .filter((t) => !t.done && matchScope(t.festivalId))
      .map((task) => {
        const fest = festLookup.get(task.festivalId);
        const badge = getDeadlineBadge(task.dueDate, task.dueLabel, task.done);
        return {
          kind: 'task' as const,
          id: `t_${task.id}`,
          sortTime: isoToSortMs(task.dueDate ?? fest?.date),
          festivalName: fest?.name ?? 'Festival',
          festivalColor: fest?.color ?? colors.primary,
          dateText: badge.text,
          urgencyTone: badge.tone,
          task,
        };
      });

    const eventItems: ActivityItem[] = state.events
      .filter((e) => matchScope(e.festivalId))
      .map((event) => {
        const fest = festLookup.get(event.festivalId);
        const dayOffset = event.day.includes('2')
          ? 86400000
          : event.day.includes('3')
          ? 172800000
          : 0;
        return {
          kind: 'event' as const,
          id: `e_${event.id}`,
          sortTime: isoToSortMs(fest?.date) + dayOffset,
          festivalName: fest?.name ?? 'Festival',
          festivalColor: fest?.color ?? colors.primary,
          dateText: fest?.date
            ? `${formatShortDate(fest.date)} • ${event.day}, ${event.time}`
            : `${event.day} • ${event.time}`,
          event,
        };
      });

    const milestoneItems: ActivityItem[] = state.milestones
      .filter((m) => m.status !== 'Completed' && matchScope(m.festivalId))
      .map((milestone) => {
        const fest = festLookup.get(milestone.festivalId);
        return {
          kind: 'milestone' as const,
          id: `m_${milestone.id}`,
          sortTime: isoToSortMs(milestone.targetDate),
          festivalName: fest?.name ?? 'Festival',
          festivalColor: fest?.color ?? colors.primary,
          dateText: `Target: ${formatShortDate(milestone.targetDate)}`,
          milestone,
        };
      });

    const merged = [...taskItems, ...eventItems, ...milestoneItems].sort(
      (a, b) => a.sortTime - b.sortTime
    );

    return {
      allItems: merged,
      counts: {
        all: merged.length,
        tasks: taskItems.length,
        events: eventItems.length,
        milestones: milestoneItems.length,
      },
    };
  }, [
    state.tasks,
    state.events,
    state.milestones,
    scope,
    activeFestival.id,
    festLookup,
    colors.primary,
  ]);

  const filteredItems = useMemo(() => {
    const list =
      filter === 'all'
        ? allItems
        : allItems.filter((item) => {
            if (filter === 'tasks') return item.kind === 'task';
            if (filter === 'events') return item.kind === 'event';
            return item.kind === 'milestone';
          });
    return list.slice(0, maxItems);
  }, [allItems, filter, maxItems]);

  const accent = activeFestival.accentColor || colors.primary;

  const filterButtons: Array<{ key: ActivityFilter; label: string; count: number }> = [
    { key: 'all', label: 'All', count: counts.all },
    { key: 'tasks', label: 'Pending Tasks', count: counts.tasks },
    { key: 'events', label: 'Events', count: counts.events },
    { key: 'milestones', label: 'Milestones', count: counts.milestones },
  ];

  return (
    <View style={styles.wrap}>
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.title, { color: colors.text }]}>
            Upcoming Activities
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSoft }]}>
            {counts.tasks} pending {counts.tasks === 1 ? 'task' : 'tasks'} •{' '}
            {counts.events} {counts.events === 1 ? 'event' : 'events'} •{' '}
            {counts.milestones}{' '}
            {counts.milestones === 1 ? 'milestone' : 'milestones'}
          </Text>
        </View>
      </View>

      {/* Filter Pills */}
      <View style={styles.pillRow}>
        {filterButtons.map((btn) => {
          const active = filter === btn.key;
          return (
            <TouchableOpacity
              key={btn.key}
              activeOpacity={0.82}
              onPress={() => setFilter(btn.key)}
              style={[
                styles.pill,
                {
                  backgroundColor: active ? accent : colors.surface,
                  borderColor: active ? accent : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.pillText,
                  { color: active ? '#FFFFFF' : colors.textMuted },
                ]}
              >
                {btn.label} ({btn.count})
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Activity Feed */}
      {filteredItems.length === 0 ? (
        <View
          style={[
            styles.emptyBox,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Ionicons
            name="checkmark-circle-outline"
            size={22}
            color={colors.success}
          />
          <Text style={[styles.emptyText, { color: colors.textMuted }]}>
            Nothing pending here! You&apos;re all caught up.
          </Text>
        </View>
      ) : (
        <View style={styles.list}>
          {filteredItems.map((item) => {
            if (item.kind === 'task') {
              const pMeta = PRIORITY_META[item.task.priority];
              const dateColor =
                item.urgencyTone === 'danger'
                  ? colors.danger
                  : item.urgencyTone === 'warning'
                  ? colors.warning
                  : colors.textMuted;
              const dateBg =
                item.urgencyTone === 'danger'
                  ? colors.dangerSoft
                  : item.urgencyTone === 'warning'
                  ? colors.warningSoft
                  : colors.surfaceAlt;

              return (
                <TouchableOpacity
                  key={item.id}
                  activeOpacity={0.85}
                  onPress={() => onEditTask(item.task)}
                  style={[
                    styles.card,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <TouchableOpacity
                    onPress={() => toggleTaskDone(item.task.id)}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    style={[styles.checkbox, { borderColor: colors.textSoft }]}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: false }}
                  />
                  <View style={styles.body}>
                    <View style={styles.topLine}>
                      <View
                        style={[
                          styles.kindPill,
                          { backgroundColor: colors.warningSoft },
                        ]}
                      >
                        <Text
                          style={[
                            styles.kindText,
                            { color: colors.warning },
                          ]}
                        >
                          Pending Task
                        </Text>
                      </View>
                      <Text
                        style={[
                          styles.festTag,
                          { color: item.festivalColor },
                        ]}
                        numberOfLines={1}
                      >
                        {item.festivalName}
                      </Text>
                    </View>
                    <Text
                      style={[styles.itemTitle, { color: colors.text }]}
                      numberOfLines={1}
                    >
                      {item.task.title}
                    </Text>
                    <View style={styles.metaLine}>
                      <View
                        style={[
                          styles.dateBadge,
                          { backgroundColor: dateBg },
                        ]}
                      >
                        <Ionicons
                          name="calendar-outline"
                          size={10}
                          color={dateColor}
                        />
                        <Text
                          style={[styles.dateText, { color: dateColor }]}
                        >
                          {item.dateText}
                        </Text>
                      </View>
                      <Text
                        style={[styles.metaSub, { color: pMeta.color }]}
                      >
                        {item.task.priority}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            }

            if (item.kind === 'event') {
              const eMeta = EVENT_CATEGORY_META[item.event.category];
              const eBg =
                state.themeMode === 'dark' ? eMeta.bgDark : eMeta.bgLight;
              return (
                <TouchableOpacity
                  key={item.id}
                  activeOpacity={0.85}
                  onPress={() => onEditEvent(item.event)}
                  style={[
                    styles.card,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <View style={[styles.iconBox, { backgroundColor: eBg }]}>
                    <Ionicons
                      name={
                        eMeta.icon as React.ComponentProps<
                          typeof Ionicons
                        >['name']
                      }
                      size={17}
                      color={eMeta.color}
                    />
                  </View>
                  <View style={styles.body}>
                    <View style={styles.topLine}>
                      <View style={[styles.kindPill, { backgroundColor: eBg }]}>
                        <Text style={[styles.kindText, { color: eMeta.color }]}>
                          Event
                        </Text>
                      </View>
                      <Text
                        style={[
                          styles.festTag,
                          { color: item.festivalColor },
                        ]}
                        numberOfLines={1}
                      >
                        {item.festivalName}
                      </Text>
                    </View>
                    <Text
                      style={[styles.itemTitle, { color: colors.text }]}
                      numberOfLines={1}
                    >
                      {item.event.title}
                    </Text>
                    <Text
                      style={[styles.metaSub, { color: colors.textMuted }]}
                      numberOfLines={1}
                    >
                      {item.dateText} • {item.event.venue}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            }

            const sMeta = MILESTONE_STATUS_META[item.milestone.status];
            const sBg =
              state.themeMode === 'dark' ? sMeta.bgDark : sMeta.bgLight;
            return (
              <TouchableOpacity
                key={item.id}
                activeOpacity={0.85}
                onPress={() => onEditMilestone?.(item.milestone)}
                style={[
                  styles.card,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ]}
              >
                <View style={[styles.iconBox, { backgroundColor: sBg }]}>
                  <Ionicons name="flag-outline" size={17} color={sMeta.color} />
                </View>
                <View style={styles.body}>
                  <View style={styles.topLine}>
                    <View style={[styles.kindPill, { backgroundColor: sBg }]}>
                      <Text style={[styles.kindText, { color: sMeta.color }]}>
                        Milestone
                      </Text>
                    </View>
                    <Text
                      style={[
                        styles.festTag,
                        { color: item.festivalColor },
                      ]}
                      numberOfLines={1}
                    >
                      {item.festivalName}
                    </Text>
                  </View>
                  <Text
                    style={[styles.itemTitle, { color: colors.text }]}
                    numberOfLines={1}
                  >
                    {item.milestone.title}
                  </Text>
                  <Text
                    style={[styles.metaSub, { color: colors.textMuted }]}
                    numberOfLines={1}
                  >
                    {item.dateText}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => cycleMilestoneStatus(item.milestone.id)}
                  style={[styles.statusChip, { backgroundColor: sBg }]}
                >
                  <Text style={[styles.statusText, { color: sMeta.color }]}>
                    {item.milestone.status}
                  </Text>
                </TouchableOpacity>
              </TouchableOpacity>
            );
          })}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    gap: 10,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 12,
    marginTop: 1,
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  pill: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  pillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  emptyBox: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  emptyText: {
    fontSize: 13,
    fontWeight: '600',
  },
  list: {
    gap: 9,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 16,
    padding: 12,
    gap: 11,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 7,
    borderWidth: 2,
    marginLeft: 4,
    marginRight: 4,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
    gap: 3,
  },
  topLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  kindPill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
  },
  kindText: {
    fontSize: 10,
    fontWeight: '800',
  },
  festTag: {
    fontSize: 10,
    fontWeight: '700',
    flexShrink: 1,
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  metaLine: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
  },
  dateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
  },
  dateText: {
    fontSize: 10,
    fontWeight: '700',
  },
  metaSub: {
    fontSize: 11,
    fontWeight: '600',
  },
  statusChip: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '800',
  },
});
