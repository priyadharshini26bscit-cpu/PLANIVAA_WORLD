import React, { useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { EmptyState } from '../components/EmptyState';
import { FilterChips } from '../components/FilterChips';
import { ProgressBar } from '../components/ProgressBar';
import { SearchBar } from '../components/SearchBar';
import { usePlaniva } from '../store';
import { PRIORITY_META } from '../theme';
import { FestTask } from '../types';
import {
  addDaysToISO,
  compareTasksByDate,
  getDeadlineBadge,
  getTaskStatusMeta,
} from '../utils';

interface TasksScreenProps {
  onAddTask: () => void;
  onEditTask: (task: FestTask) => void;
  onOpenCalendar: () => void;
  onOpenReport: () => void;
}

type StatusFilter = 'All' | 'Pending' | 'Done';
type PriorityFilter = 'All' | 'High' | 'Medium' | 'Low';
type SortMode = 'date' | 'priority';

export const TasksScreen: React.FC<TasksScreenProps> = ({
  onAddTask,
  onEditTask,
  onOpenCalendar,
  onOpenReport,
}) => {
  const {
    state,
    colors,
    activeFestival,
    festivalTasks,
    completedTasksCount,
    addTask,
    toggleTaskDone,
  } = usePlaniva();
  const accent = activeFestival.accentColor || colors.primary;

  const [quickTitle, setQuickTitle] = useState('');
  const [quickDescription, setQuickDescription] = useState('');
  const [showQuickDesc, setShowQuickDesc] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('All');
  const [sortMode, setSortMode] = useState<SortMode>('date');

  const progress =
    festivalTasks.length > 0 ? completedTasksCount / festivalTasks.length : 0;

  const pendingTasksCount = festivalTasks.length - completedTasksCount;
  const overdueTasksCount = useMemo(
    () =>
      festivalTasks.filter((t) => getTaskStatusMeta(t).label === 'Overdue')
        .length,
    [festivalTasks]
  );

  const filteredTasks = useMemo(() => {
    const priorityRank = { High: 0, Medium: 1, Low: 2 };
    const q = searchQuery.trim().toLowerCase();
    return festivalTasks
      .filter((t) => {
        if (statusFilter === 'Pending' && t.done) return false;
        if (statusFilter === 'Done' && !t.done) return false;
        if (priorityFilter !== 'All' && t.priority !== priorityFilter) {
          return false;
        }
        if (q) {
          const hay = `${t.title} ${t.description ?? ''} ${t.assignee}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortMode === 'date') {
          const byDate = compareTasksByDate(a, b);
          if (byDate !== 0) return byDate;
          return priorityRank[a.priority] - priorityRank[b.priority];
        }
        if (a.done !== b.done) return a.done ? 1 : -1;
        return priorityRank[a.priority] - priorityRank[b.priority];
      });
  }, [festivalTasks, searchQuery, statusFilter, priorityFilter, sortMode]);

  const handleQuickAdd = () => {
    const trimmed = quickTitle.trim();
    if (!trimmed) return;
    addTask({
      title: trimmed,
      description: quickDescription.trim() || undefined,
      assignee: 'Me',
      dueDate: addDaysToISO(7),
      dueLabel: 'In 7 days',
      priority: 'Medium',
      done: false,
    });
    setQuickTitle('');
    setQuickDescription('');
    setShowQuickDesc(false);
  };

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.content}
    >
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.title, { color: colors.text }]}>Tasks</Text>
          <Text style={[styles.subtitle, { color: colors.textSoft }]}>
            {completedTasksCount} of {festivalTasks.length} tasks done for{' '}
            {activeFestival.name}
          </Text>
        </View>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={onAddTask}
          style={[styles.addBtn, { backgroundColor: accent }]}
        >
          <Ionicons name="add" size={18} color="#FFFFFF" />
          <Text style={styles.addBtnText}>Add Task</Text>
        </TouchableOpacity>
      </View>

      {/* Progress & Task Tracking Summary Card */}
      <View
        style={[
          styles.progressCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
      <View style={styles.progressTop}>
        <Text style={[styles.progressTitle, { color: colors.text }]}>
          Task Tracking Overview
        </Text>
        <TouchableOpacity
          onPress={onOpenReport}
          style={[
            styles.reportPill,
            { backgroundColor: `${accent}16` },
          ]}
        >
          <Ionicons name="document-text-outline" size={12} color={accent} />
          <Text style={[styles.reportPillText, { color: accent }]}>
            Report ({Math.round(progress * 100)}%)
          </Text>
        </TouchableOpacity>
      </View>
        <ProgressBar
          progress={progress}
          trackColor={colors.surfaceAlt}
          fillColor={progress === 1 ? colors.success : accent}
          height={10}
        />
        <View style={styles.trackingGrid}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setStatusFilter('All')}
            style={[
              styles.trackBox,
              {
                backgroundColor:
                  statusFilter === 'All' ? `${accent}16` : colors.surfaceAlt,
                borderColor:
                  statusFilter === 'All' ? accent : colors.border,
              },
            ]}
          >
            <Text style={[styles.trackNum, { color: colors.text }]}>
              {festivalTasks.length}
            </Text>
            <Text style={[styles.trackLabel, { color: colors.textSoft }]}>
              Total
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setStatusFilter('Done')}
            style={[
              styles.trackBox,
              {
                backgroundColor:
                  statusFilter === 'Done'
                    ? colors.successSoft
                    : colors.surfaceAlt,
                borderColor:
                  statusFilter === 'Done' ? colors.success : colors.border,
              },
            ]}
          >
            <Text style={[styles.trackNum, { color: colors.success }]}>
              {completedTasksCount}
            </Text>
            <Text style={[styles.trackLabel, { color: colors.success }]}>
              Completed
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setStatusFilter('Pending')}
            style={[
              styles.trackBox,
              {
                backgroundColor:
                  statusFilter === 'Pending'
                    ? colors.warningSoft
                    : colors.surfaceAlt,
                borderColor:
                  statusFilter === 'Pending' ? colors.warning : colors.border,
              },
            ]}
          >
            <Text style={[styles.trackNum, { color: colors.warning }]}>
              {pendingTasksCount}
            </Text>
            <Text style={[styles.trackLabel, { color: colors.warning }]}>
              Pending
              {overdueTasksCount > 0 ? ` (${overdueTasksCount} late)` : ''}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Quick Add Card with Task Name + Optional Description */}
      <View
        style={[
          styles.quickCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.quickWrap}>
          <TextInput
            value={quickTitle}
            onChangeText={setQuickTitle}
            onSubmitEditing={handleQuickAdd}
            returnKeyType="done"
            placeholder="Add a task name..."
            placeholderTextColor={colors.textSoft}
            style={[styles.quickInput, { color: colors.text }]}
          />
          <TouchableOpacity
            onPress={() => setShowQuickDesc((prev) => !prev)}
            style={[
              styles.descToggle,
              {
                backgroundColor: showQuickDesc
                  ? `${accent}18`
                  : colors.surfaceAlt,
              },
            ]}
            accessibilityLabel="Toggle task description field"
          >
            <Ionicons
              name="document-text-outline"
              size={17}
              color={showQuickDesc ? accent : colors.textSoft}
            />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleQuickAdd}
            disabled={!quickTitle.trim()}
            style={[
              styles.quickSend,
              {
                backgroundColor: quickTitle.trim() ? accent : colors.surfaceAlt,
              },
            ]}
            accessibilityLabel="Quick add task"
          >
            <Ionicons
              name="arrow-up"
              size={18}
              color={quickTitle.trim() ? '#FFFFFF' : colors.textSoft}
            />
          </TouchableOpacity>
        </View>

        {showQuickDesc && (
          <TextInput
            value={quickDescription}
            onChangeText={setQuickDescription}
            placeholder="Task description (details, notes, vendor info...)"
            placeholderTextColor={colors.textSoft}
            multiline
            style={[
              styles.quickDescInput,
              {
                color: colors.text,
                backgroundColor: colors.surfaceAlt,
                borderColor: colors.border,
              },
            ]}
          />
        )}
      </View>

      {/* Search Tasks */}
      <SearchBar
        value={searchQuery}
        onChangeText={setSearchQuery}
        placeholder="Search tasks by name or description..."
        accessibilityLabel="Search tasks"
      />

      {/* Filters */}
      <FilterChips
        options={['All', 'Pending', 'Done'] as const}
        selected={statusFilter}
        onSelect={setStatusFilter}
      />

      <FilterChips
        options={['All', 'High', 'Medium', 'Low'] as const}
        selected={priorityFilter}
        onSelect={setPriorityFilter}
        getLabel={(p) => (p === 'All' ? 'Any Priority' : `${p} Priority`)}
      />

      {/* Deadline Sort Bar */}
      <View style={styles.sortRow}>
        <View style={styles.sortLabelWrap}>
          <Ionicons name="calendar-outline" size={14} color={accent} />
          <Text style={[styles.sortLabel, { color: colors.textMuted }]}>
            Deadlines sorted by{' '}
            <Text style={{ fontWeight: '800', color: colors.text }}>
              {sortMode === 'date' ? 'Date Order' : 'Priority'}
            </Text>
          </Text>
        </View>
        <TouchableOpacity
          onPress={onOpenCalendar}
          style={[
            styles.sortBtn,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Ionicons name="calendar-outline" size={13} color={accent} />
          <Text style={[styles.sortBtnText, { color: accent }]}>Calendar</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() =>
            setSortMode((prev) => (prev === 'date' ? 'priority' : 'date'))
          }
          style={[
            styles.sortBtn,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Ionicons name="swap-vertical" size={13} color={accent} />
          <Text style={[styles.sortBtnText, { color: accent }]}>
            {sortMode === 'date' ? 'Sort: Priority' : 'Sort: Date'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Task List */}
      {filteredTasks.length === 0 ? (
        <EmptyState
          icon="checkbox-outline"
          title="No tasks here"
          subtitle={
            festivalTasks.length === 0
              ? 'Add task names and descriptions to keep your team organized.'
              : 'No tasks match your search or filter right now.'
          }
          actionLabel="Add Task"
          onAction={onAddTask}
        />
      ) : (
        <View style={styles.listGap}>
          {filteredTasks.map((task) => {
            const pMeta = PRIORITY_META[task.priority];
            const pBg =
              state.themeMode === 'dark' ? pMeta.bgDark : pMeta.bgLight;
            const statusMeta = getTaskStatusMeta(task);
            const statusColor =
              statusMeta.tone === 'success'
                ? colors.success
                : statusMeta.tone === 'danger'
                ? colors.danger
                : colors.warning;
            const statusBg =
              statusMeta.tone === 'success'
                ? colors.successSoft
                : statusMeta.tone === 'danger'
                ? colors.dangerSoft
                : colors.warningSoft;
            const deadline = getDeadlineBadge(
              task.dueDate,
              task.dueLabel,
              task.done
            );
            const deadlineColor =
              deadline.tone === 'danger'
                ? colors.danger
                : deadline.tone === 'warning'
                ? colors.warning
                : deadline.tone === 'done'
                ? colors.textSoft
                : colors.textMuted;
            const deadlineBg =
              deadline.tone === 'danger'
                ? colors.dangerSoft
                : deadline.tone === 'warning'
                ? colors.warningSoft
                : colors.surfaceAlt;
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
                    opacity: task.done ? 0.72 : 1,
                  },
                ]}
              >
                <TouchableOpacity
                  onPress={() => toggleTaskDone(task.id)}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  style={[
                    styles.checkBox,
                    task.done
                      ? {
                          backgroundColor: colors.success,
                          borderColor: colors.success,
                        }
                      : { borderColor: colors.textSoft },
                  ]}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: task.done }}
                >
                  {task.done && (
                    <Ionicons name="checkmark" size={15} color="#FFFFFF" />
                  )}
                </TouchableOpacity>

                <View style={styles.taskBody}>
                  <View style={styles.taskTitleRow}>
                    <Text
                      style={[
                        styles.taskTitle,
                        {
                          color: task.done ? colors.textSoft : colors.text,
                          textDecorationLine: task.done ? 'line-through' : 'none',
                        },
                      ]}
                    >
                      {task.title}
                    </Text>
                    <View
                      style={[styles.priorityPill, { backgroundColor: pBg }]}
                    >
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
                    <Ionicons
                      name="create-outline"
                      size={15}
                      color={colors.textSoft}
                    />
                  </View>

                  {task.description ? (
                    <Text
                      style={[styles.taskDesc, { color: colors.textMuted }]}
                      numberOfLines={2}
                    >
                      {task.description}
                    </Text>
                  ) : null}

                  <View style={styles.metaRow}>
                    <View
                      style={[
                        styles.statusBadge,
                        { backgroundColor: statusBg },
                      ]}
                    >
                      <Ionicons
                        name={statusMeta.icon}
                        size={11}
                        color={statusColor}
                      />
                      <Text
                        style={[
                          styles.statusBadgeText,
                          { color: statusColor },
                        ]}
                      >
                        {statusMeta.label}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.deadlineBadge,
                        { backgroundColor: deadlineBg },
                      ]}
                    >
                      <Ionicons
                        name="calendar-outline"
                        size={11}
                        color={deadlineColor}
                      />
                      <Text
                        style={[
                          styles.deadlineText,
                          { color: deadlineColor },
                        ]}
                      >
                        {deadline.text}
                      </Text>
                    </View>
                    <Ionicons
                      name="person-outline"
                      size={12}
                      color={colors.textSoft}
                    />
                    <Text
                      style={[styles.metaText, { color: colors.textSoft }]}
                    >
                      {task.assignee}
                    </Text>
                  </View>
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
    gap: 12,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
  },
  addBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  progressCard: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 15,
    gap: 10,
  },
  progressTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  progressPct: {
    fontSize: 15,
    fontWeight: '800',
  },
  reportPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  reportPillText: {
    fontSize: 11,
    fontWeight: '800',
  },
  trackingGrid: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
  },
  trackBox: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 13,
    paddingVertical: 10,
    paddingHorizontal: 6,
    alignItems: 'center',
    gap: 2,
  },
  trackNum: {
    fontSize: 19,
    fontWeight: '900',
  },
  trackLabel: {
    fontSize: 10,
    fontWeight: '700',
    textAlign: 'center',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
  },
  statusBadgeText: {
    fontSize: 10,
    fontWeight: '800',
  },
  quickCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 8,
    gap: 8,
  },
  quickWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 8,
    gap: 7,
  },
  quickInput: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 6,
  },
  descToggle: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickSend: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickDescInput: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    minHeight: 58,
    textAlignVertical: 'top',
  },
  listGap: {
    gap: 10,
    marginTop: 2,
  },
  taskCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderWidth: 1,
    borderRadius: 16,
    padding: 13,
    gap: 12,
  },
  checkBox: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  taskBody: {
    flex: 1,
    gap: 5,
  },
  taskTitleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  taskTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 19,
  },
  taskDesc: {
    fontSize: 12,
    lineHeight: 17,
  },
  sortRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 2,
  },
  sortLabelWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sortLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  sortBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  sortBtnText: {
    fontSize: 11,
    fontWeight: '700',
  },
  deadlineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
    marginRight: 4,
  },
  deadlineText: {
    fontSize: 10,
    fontWeight: '700',
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 4,
    marginTop: 1,
  },
  metaText: {
    fontSize: 11,
    fontWeight: '600',
  },
  priorityPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
});
