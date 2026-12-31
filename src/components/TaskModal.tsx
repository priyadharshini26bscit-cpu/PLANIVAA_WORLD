import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { usePlaniva } from '../store';
import { PRIORITY_META } from '../theme';
import { FestTask, TASK_PRIORITIES, TaskPriority } from '../types';
import {
  addDaysFromISO,
  addDaysToISO,
  getDeadlineBadge,
  isValidISODate,
} from '../utils';
import { ConfirmDeleteButton } from './ConfirmDeleteButton';
import { ModalSheet } from './ModalSheet';

interface TaskModalProps {
  visible: boolean;
  editingTask: FestTask | null;
  onSaved?: (message: string) => void;
  onClose: () => void;
}

export const TaskModal: React.FC<TaskModalProps> = ({
  visible,
  editingTask,
  onSaved,
  onClose,
}) => {
  const { state, colors, activeFestival, addTask, updateTask, deleteTask } =
    usePlaniva();
  const accent = activeFestival.accentColor || colors.primary;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [festivalId, setFestivalId] = useState(activeFestival.id);
  const [assignee, setAssignee] = useState('Me');
  const [dueDate, setDueDate] = useState(addDaysToISO(7));
  const [dueLabel, setDueLabel] = useState('In 7 days');
  const [priority, setPriority] = useState<TaskPriority>('Medium');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!visible) return;
    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description ?? '');
      setFestivalId(editingTask.festivalId);
      setAssignee(editingTask.assignee);
      setDueDate(editingTask.dueDate ?? '');
      setDueLabel(editingTask.dueLabel);
      setPriority(editingTask.priority);
    } else {
      setTitle('');
      setDescription('');
      setFestivalId(activeFestival.id);
      setAssignee('Me');
      const defDate = addDaysToISO(7);
      setDueDate(defDate);
      setDueLabel('In 7 days');
      setPriority('Medium');
    }
    setError('');
  }, [visible, editingTask, activeFestival.id]);

  const applyDatePreset = (days: number) => {
    const nextISO = addDaysToISO(days);
    setDueDate(nextISO);
    setDueLabel(days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : `In ${days} days`);
    setError('');
  };

  const handleSave = () => {
    if (!title.trim()) {
      setError('Please enter a task name.');
      return;
    }
    const trimmedDate = dueDate.trim();
    if (trimmedDate && !isValidISODate(trimmedDate)) {
      setError('Due date must use YYYY-MM-DD (e.g. 2027-01-10).');
      return;
    }

    const cleanDesc = description.trim();
    const previewBadge = trimmedDate
      ? getDeadlineBadge(trimmedDate, dueLabel, false).text
      : dueLabel.trim() || 'Soon';

    const payload = {
      title: title.trim(),
      description: cleanDesc || undefined,
      assignee: assignee.trim() || 'Team',
      dueDate: trimmedDate || undefined,
      dueLabel: previewBadge,
      priority,
      done: editingTask ? editingTask.done : false,
    };

    if (editingTask) {
      updateTask({
        ...payload,
        id: editingTask.id,
        festivalId,
      });
      onSaved?.(`Updated task "${payload.title}"`);
    } else {
      addTask({
        ...payload,
        festivalId,
      });
      onSaved?.(`Added task "${payload.title}"`);
    }
    onClose();
  };

  const selectedFest =
    state.festivals.find((f) => f.id === festivalId) ?? activeFestival;

  return (
    <ModalSheet
      visible={visible}
      title={editingTask ? 'Edit Festival Task' : 'Add Festival Task'}
      subtitle={selectedFest.name}
      onClose={onClose}
    >
      <View style={styles.field}>
        <Text style={[styles.label, { color: colors.textMuted }]}>
          Task Name *
        </Text>
        <TextInput
          value={title}
          onChangeText={(v) => {
            setTitle(v);
            setError('');
          }}
          placeholder="e.g. Pick up stage wristbands"
          placeholderTextColor={colors.textSoft}
          style={[
            styles.input,
            {
              backgroundColor: colors.surfaceAlt,
              color: colors.text,
              borderColor: colors.border,
            },
          ]}
        />
      </View>

      <View style={styles.field}>
        <Text style={[styles.label, { color: colors.textMuted }]}>
          Description
        </Text>
        <TextInput
          value={description}
          onChangeText={setDescription}
          placeholder="Add details, checklist notes, vendor contact, or instructions..."
          placeholderTextColor={colors.textSoft}
          multiline
          style={[
            styles.input,
            styles.multiline,
            {
              backgroundColor: colors.surfaceAlt,
              color: colors.text,
              borderColor: colors.border,
            },
          ]}
        />
      </View>

      {state.festivals.length > 1 && (
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.textMuted }]}>
            Festival
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.festRow}
          >
            {state.festivals.map((fest) => {
              const active = fest.id === festivalId;
              return (
                <TouchableOpacity
                  key={fest.id}
                  onPress={() => setFestivalId(fest.id)}
                  style={[
                    styles.festPill,
                    {
                      backgroundColor: active
                        ? fest.accentColor
                        : colors.surfaceAlt,
                      borderColor: active ? fest.accentColor : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: '700',
                      color: active ? '#FFFFFF' : colors.textMuted,
                    }}
                  >
                    {fest.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      )}

      <View style={styles.field}>
        <Text style={[styles.label, { color: colors.textMuted }]}>
          Deadline Date (YYYY-MM-DD)
        </Text>
        <View style={styles.presetRow}>
          {[
            { label: 'Today', days: 0 },
            { label: 'Tomorrow', days: 1 },
            { label: '+3d', days: 3 },
            { label: '+7d', days: 7 },
            { label: '+14d', days: 14 },
          ].map((preset) => {
            const target = addDaysToISO(preset.days);
            const active = dueDate === target;
            return (
              <TouchableOpacity
                key={preset.label}
                onPress={() => applyDatePreset(preset.days)}
                style={[
                  styles.presetChip,
                  {
                    backgroundColor: active ? accent : colors.surfaceAlt,
                    borderColor: active ? accent : colors.border,
                  },
                ]}
              >
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: '700',
                    color: active ? '#FFFFFF' : colors.textMuted,
                  }}
                >
                  {preset.label}
                </Text>
              </TouchableOpacity>
            );
          })}
          {editingTask && (
            <>
              <TouchableOpacity
                onPress={() => {
                  const next = addDaysFromISO(dueDate || addDaysToISO(0), 1);
                  setDueDate(next);
                  setDueLabel(getDeadlineBadge(next, dueLabel, false).text);
                  setError('');
                }}
                style={[
                  styles.presetChip,
                  {
                    backgroundColor: colors.warningSoft,
                    borderColor: colors.warning,
                  },
                ]}
              >
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: '700',
                    color: colors.warning,
                  }}
                >
                  Push +1d
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  const next = addDaysFromISO(dueDate || addDaysToISO(0), 7);
                  setDueDate(next);
                  setDueLabel(getDeadlineBadge(next, dueLabel, false).text);
                  setError('');
                }}
                style={[
                  styles.presetChip,
                  {
                    backgroundColor: colors.warningSoft,
                    borderColor: colors.warning,
                  },
                ]}
              >
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: '700',
                    color: colors.warning,
                  }}
                >
                  Push +7d
                </Text>
              </TouchableOpacity>
            </>
          )}
        </View>
        <View style={styles.twoCol}>
          <View style={styles.half}>
            <TextInput
              value={dueDate}
              onChangeText={(v) => {
                setDueDate(v);
                setError('');
              }}
              placeholder="2027-01-10"
              placeholderTextColor={colors.textSoft}
              style={[
                styles.input,
                {
                  backgroundColor: colors.surfaceAlt,
                  color: colors.text,
                  borderColor: colors.border,
                },
              ]}
            />
          </View>
          <View style={styles.half}>
            <TextInput
              value={assignee}
              onChangeText={setAssignee}
              placeholder="Assigned to (e.g. Me)"
              placeholderTextColor={colors.textSoft}
              style={[
                styles.input,
                {
                  backgroundColor: colors.surfaceAlt,
                  color: colors.text,
                  borderColor: colors.border,
                },
              ]}
            />
          </View>
        </View>
        {dueDate.trim() && isValidISODate(dueDate.trim()) ? (
          <Text style={[styles.deadlinePreview, { color: colors.textSoft }]}>
            Deadline: {getDeadlineBadge(dueDate.trim(), dueLabel, false).text}
          </Text>
        ) : null}
      </View>

      <View style={styles.field}>
        <Text style={[styles.label, { color: colors.textMuted }]}>
          Priority
        </Text>
        <View style={styles.pillRow}>
          {TASK_PRIORITIES.map((p) => {
            const active = p === priority;
            const meta = PRIORITY_META[p];
            return (
              <TouchableOpacity
                key={p}
                onPress={() => setPriority(p)}
                style={[
                  styles.pill,
                  {
                    backgroundColor: active ? meta.color : colors.surfaceAlt,
                    borderColor: active ? meta.color : colors.border,
                  },
                ]}
              >
                <Text
                  style={{
                    color: active ? '#FFFFFF' : colors.textMuted,
                    fontSize: 13,
                    fontWeight: '700',
                  }}
                >
                  {p}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {error ? (
        <Text style={[styles.errorText, { color: colors.danger }]}>{error}</Text>
      ) : null}

      <TouchableOpacity
        onPress={handleSave}
        activeOpacity={0.85}
        style={[styles.saveBtn, { backgroundColor: selectedFest.accentColor || accent }]}
      >
        <Text style={styles.saveText}>
          {editingTask ? 'Save Task' : 'Add Task'}
        </Text>
      </TouchableOpacity>

      {editingTask && (
        <ConfirmDeleteButton
          label="Delete task"
          onConfirm={() => {
            deleteTask(editingTask.id);
            onClose();
          }}
        />
      )}
    </ModalSheet>
  );
};

const styles = StyleSheet.create({
  field: {
    gap: 6,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
  },
  input: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
  },
  multiline: {
    minHeight: 78,
    textAlignVertical: 'top',
  },
  festRow: {
    gap: 8,
  },
  festPill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  presetRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  presetChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  deadlinePreview: {
    fontSize: 11,
    fontWeight: '600',
  },
  twoCol: {
    flexDirection: 'row',
    gap: 10,
  },
  half: {
    flex: 1,
  },
  pillRow: {
    flexDirection: 'row',
    gap: 8,
  },
  pill: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  errorText: {
    fontSize: 12,
    fontWeight: '600',
  },
  saveBtn: {
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  saveText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});
