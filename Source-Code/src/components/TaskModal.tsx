import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { usePlaniva } from '../store';
import { PRIORITY_META } from '../theme';
import { FestTask, TASK_PRIORITIES, TaskPriority } from '../types';
import { ConfirmDeleteButton } from './ConfirmDeleteButton';
import { ModalSheet } from './ModalSheet';

interface TaskModalProps {
  visible: boolean;
  editingTask: FestTask | null;
  onClose: () => void;
}

export const TaskModal: React.FC<TaskModalProps> = ({
  visible,
  editingTask,
  onClose,
}) => {
  const { colors, activeFestival, addTask, updateTask, deleteTask } =
    usePlaniva();
  const accent = activeFestival.accentColor || colors.primary;

  const [title, setTitle] = useState('');
  const [assignee, setAssignee] = useState('Me');
  const [dueLabel, setDueLabel] = useState('This week');
  const [priority, setPriority] = useState<TaskPriority>('Medium');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!visible) return;
    if (editingTask) {
      setTitle(editingTask.title);
      setAssignee(editingTask.assignee);
      setDueLabel(editingTask.dueLabel);
      setPriority(editingTask.priority);
    } else {
      setTitle('');
      setAssignee('Me');
      setDueLabel('This week');
      setPriority('Medium');
    }
    setError('');
  }, [visible, editingTask]);

  const handleSave = () => {
    if (!title.trim()) {
      setError('Please enter what needs to be done.');
      return;
    }
    const payload = {
      title: title.trim(),
      assignee: assignee.trim() || 'Team',
      dueLabel: dueLabel.trim() || 'Soon',
      priority,
      done: editingTask ? editingTask.done : false,
    };

    if (editingTask) {
      updateTask({
        ...payload,
        id: editingTask.id,
        festivalId: editingTask.festivalId,
      });
    } else {
      addTask(payload);
    }
    onClose();
  };

  return (
    <ModalSheet
      visible={visible}
      title={editingTask ? 'Edit Task' : 'New Task'}
      subtitle={activeFestival.name}
      onClose={onClose}
    >
      <View style={styles.field}>
        <Text style={[styles.label, { color: colors.textMuted }]}>Task *</Text>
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

      <View style={styles.twoCol}>
        <View style={[styles.field, styles.half]}>
          <Text style={[styles.label, { color: colors.textMuted }]}>
            Assigned To
          </Text>
          <TextInput
            value={assignee}
            onChangeText={setAssignee}
            placeholder="Me"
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
        <View style={[styles.field, styles.half]}>
          <Text style={[styles.label, { color: colors.textMuted }]}>Due</Text>
          <TextInput
            value={dueLabel}
            onChangeText={setDueLabel}
            placeholder="In 3 days"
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
        style={[styles.saveBtn, { backgroundColor: accent }]}
      >
        <Text style={styles.saveText}>
          {editingTask ? 'Save Changes' : 'Add Task'}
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
