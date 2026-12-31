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
import { usePlaniva } from '../store';
import { PRIORITY_META } from '../theme';
import { FestTask } from '../types';

interface TasksScreenProps {
  onAddTask: () => void;
  onEditTask: (task: FestTask) => void;
}

type StatusFilter = 'All' | 'Pending' | 'Done';
type PriorityFilter = 'All' | 'High' | 'Medium' | 'Low';

export const TasksScreen: React.FC<TasksScreenProps> = ({
  onAddTask,
  onEditTask,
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

  const [quickText, setQuickText] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('All');

  const progress =
    festivalTasks.length > 0 ? completedTasksCount / festivalTasks.length : 0;

  const filteredTasks = useMemo(() => {
    const priorityRank = { High: 0, Medium: 1, Low: 2 };
    return festivalTasks
      .filter((t) => {
        if (statusFilter === 'Pending' && t.done) return false;
        if (statusFilter === 'Done' && !t.done) return false;
        if (priorityFilter !== 'All' && t.priority !== priorityFilter) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.done !== b.done) return a.done ? 1 : -1;
        return priorityRank[a.priority] - priorityRank[b.priority];
      });
  }, [festivalTasks, statusFilter, priorityFilter]);

  const handleQuickAdd = () => {
    const trimmed = quickText.trim();
    if (!trimmed) return;
    addTask({
      title: trimmed,
      assignee: 'Me',
      dueLabel: 'This week',
      priority: 'Medium',
      done: false,
    });
    setQuickText('');
  };

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.content}
    >
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.title, { color: colors.text }]}>Checklist</Text>
          <Text style={[styles.subtitle, { color: colors.textSoft }]}>
            {completedTasksCount} of {festivalTasks.length} tasks done
          </Text>
        </View>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={onAddTask}
          style={[styles.addBtn, { backgroundColor: accent }]}
        >
          <Ionicons name="add" size={18} color="#FFFFFF" />
          <Text style={styles.addBtnText}>Details</Text>
        </TouchableOpacity>
      </View>

      {/* Progress Card */}
      <View
        style={[
          styles.progressCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.progressTop}>
          <Text style={[styles.progressTitle, { color: colors.text }]}>
            Fest Readiness
          </Text>
          <Text style={[styles.progressPct, { color: accent }]}>
            {Math.round(progress * 100)}%
          </Text>
        </View>
        <ProgressBar
          progress={progress}
          trackColor={colors.surfaceAlt}
          fillColor={progress === 1 ? colors.success : accent}
          height={10}
        />
      </View>

      {/* Quick Add Input */}
      <View
        style={[
          styles.quickWrap,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <TextInput
          value={quickText}
          onChangeText={setQuickText}
          onSubmitEditing={handleQuickAdd}
          returnKeyType="done"
          placeholder="Quick add a task (e.g. Book extension cords)..."
          placeholderTextColor={colors.textSoft}
          style={[styles.quickInput, { color: colors.text }]}
        />
        <TouchableOpacity
          onPress={handleQuickAdd}
          disabled={!quickText.trim()}
          style={[
            styles.quickSend,
            {
              backgroundColor: quickText.trim() ? accent : colors.surfaceAlt,
            },
          ]}
          accessibilityLabel="Quick add task"
        >
          <Ionicons
            name="arrow-up"
            size={18}
            color={quickText.trim() ? '#FFFFFF' : colors.textSoft}
          />
        </TouchableOpacity>
      </View>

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

      {/* Task List */}
      {filteredTasks.length === 0 ? (
        <EmptyState
          icon="checkbox-outline"
          title="No tasks here"
          subtitle={
            festivalTasks.length === 0
              ? 'Use the quick-add box above to list everything your team needs to prepare.'
              : 'No tasks match this filter right now.'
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
                  <View style={styles.metaRow}>
                    <Ionicons
                      name="person-outline"
                      size={12}
                      color={colors.textSoft}
                    />
                    <Text
                      style={[styles.metaText, { color: colors.textMuted }]}
                    >
                      {task.assignee}
                    </Text>
                    <Text style={{ color: colors.border }}>•</Text>
                    <Ionicons
                      name="time-outline"
                      size={12}
                      color={colors.textSoft}
                    />
                    <Text
                      style={[styles.metaText, { color: colors.textMuted }]}
                    >
                      {task.dueLabel}
                    </Text>
                  </View>
                </View>

                <View style={[styles.priorityPill, { backgroundColor: pBg }]}>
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
  quickWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 16,
    paddingLeft: 14,
    paddingRight: 6,
    paddingVertical: 6,
    gap: 8,
  },
  quickInput: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 6,
  },
  quickSend: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listGap: {
    gap: 9,
    marginTop: 2,
  },
  taskCard: {
    flexDirection: 'row',
    alignItems: 'center',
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
  },
  taskBody: {
    flex: 1,
    gap: 4,
  },
  taskTitle: {
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 19,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 11,
    fontWeight: '600',
  },
  priorityPill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
});
