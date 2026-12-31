import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { usePlaniva } from '../store';
import { MILESTONE_STATUS_META } from '../theme';
import {
  MILESTONE_STATUSES,
  Milestone,
  MilestoneStatus,
} from '../types';
import { addDaysToISO, formatShortDate, isValidISODate } from '../utils';
import { ConfirmDeleteButton } from './ConfirmDeleteButton';
import { ModalSheet } from './ModalSheet';

interface MilestoneModalProps {
  visible: boolean;
  editingMilestone: Milestone | null;
  defaultFestivalId?: string;
  onClose: () => void;
}

export const MilestoneModal: React.FC<MilestoneModalProps> = ({
  visible,
  editingMilestone,
  defaultFestivalId,
  onClose,
}) => {
  const {
    state,
    colors,
    activeFestival,
    addMilestone,
    updateMilestone,
    deleteMilestone,
  } = usePlaniva();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [festivalId, setFestivalId] = useState(
    defaultFestivalId ?? activeFestival.id
  );
  const [targetDate, setTargetDate] = useState(addDaysToISO(7));
  const [status, setStatus] = useState<MilestoneStatus>('Not Started');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!visible) return;
    if (editingMilestone) {
      setTitle(editingMilestone.title);
      setDescription(editingMilestone.description ?? '');
      setFestivalId(editingMilestone.festivalId);
      setTargetDate(editingMilestone.targetDate);
      setStatus(editingMilestone.status);
    } else {
      setTitle('');
      setDescription('');
      setFestivalId(defaultFestivalId ?? activeFestival.id);
      setTargetDate(addDaysToISO(7));
      setStatus('Not Started');
    }
    setError('');
  }, [visible, editingMilestone, defaultFestivalId, activeFestival.id]);

  const selectedFest =
    state.festivals.find((f) => f.id === festivalId) ?? activeFestival;
  const accent = selectedFest.accentColor || colors.primary;

  const handleSave = () => {
    if (!title.trim()) {
      setError('Please enter a milestone title.');
      return;
    }
    if (!isValidISODate(targetDate)) {
      setError('Target date must use YYYY-MM-DD (e.g. 2027-01-12).');
      return;
    }

    const payload = {
      title: title.trim(),
      description: description.trim() || undefined,
      targetDate: targetDate.trim(),
      status,
    };

    if (editingMilestone) {
      updateMilestone({
        ...payload,
        id: editingMilestone.id,
        festivalId,
      });
    } else {
      addMilestone({
        ...payload,
        festivalId,
      });
    }
    onClose();
  };

  return (
    <ModalSheet
      visible={visible}
      title={editingMilestone ? 'Edit Milestone' : 'New Milestone'}
      subtitle={selectedFest.name}
      onClose={onClose}
    >
      <View style={styles.field}>
        <Text style={[styles.label, { color: colors.textMuted }]}>
          Milestone Title *
        </Text>
        <TextInput
          value={title}
          onChangeText={(v) => {
            setTitle(v);
            setError('');
          }}
          placeholder="e.g. Finalize Stage Lineup"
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
          placeholder="Optional details about what completes this milestone..."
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
          Target Date (YYYY-MM-DD)
        </Text>
        <View style={styles.presetRow}>
          {[
            { label: 'Today', days: 0 },
            { label: '+3d', days: 3 },
            { label: '+7d', days: 7 },
            { label: '+14d', days: 14 },
          ].map((preset) => {
            const iso = addDaysToISO(preset.days);
            const active = targetDate === iso;
            return (
              <TouchableOpacity
                key={preset.label}
                onPress={() => {
                  setTargetDate(iso);
                  setError('');
                }}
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
        </View>
        <TextInput
          value={targetDate}
          onChangeText={(v) => {
            setTargetDate(v);
            setError('');
          }}
          placeholder="2027-01-12"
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
        {isValidISODate(targetDate) && (
          <Text style={[styles.previewText, { color: colors.textSoft }]}>
            Target: {formatShortDate(targetDate)}
          </Text>
        )}
      </View>

      <View style={styles.field}>
        <Text style={[styles.label, { color: colors.textMuted }]}>Status</Text>
        <View style={styles.statusRow}>
          {MILESTONE_STATUSES.map((s) => {
            const active = s === status;
            const meta = MILESTONE_STATUS_META[s];
            return (
              <TouchableOpacity
                key={s}
                onPress={() => setStatus(s)}
                activeOpacity={0.82}
                style={[
                  styles.statusBtn,
                  {
                    backgroundColor: active ? meta.color : colors.surfaceAlt,
                    borderColor: active ? meta.color : colors.border,
                  },
                ]}
              >
                <Ionicons
                  name={
                    meta.icon as React.ComponentProps<typeof Ionicons>['name']
                  }
                  size={13}
                  color={active ? '#FFFFFF' : meta.color}
                />
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: '700',
                    color: active ? '#FFFFFF' : colors.textMuted,
                  }}
                  numberOfLines={1}
                >
                  {s}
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
          {editingMilestone ? 'Save Milestone' : 'Create Milestone'}
        </Text>
      </TouchableOpacity>

      {editingMilestone && (
        <ConfirmDeleteButton
          label="Delete milestone"
          onConfirm={() => {
            deleteMilestone(editingMilestone.id);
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
    minHeight: 70,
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
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  previewText: {
    fontSize: 11,
    fontWeight: '600',
  },
  statusRow: {
    flexDirection: 'row',
    gap: 7,
  },
  statusBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: 12,
    borderWidth: 1,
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
