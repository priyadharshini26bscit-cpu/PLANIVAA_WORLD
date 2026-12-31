import React, { useMemo, useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { buildSmartAlerts } from '../notifications';
import { usePlaniva } from '../store';
import { FestTask, ReminderType } from '../types';
import { addDaysToISO, formatShortDate, isValidISODate } from '../utils';
import { ModalSheet } from './ModalSheet';

interface NotificationsModalProps {
  visible: boolean;
  onEditTask: (task: FestTask) => void;
  onNotify?: (message: string) => void;
  onClose: () => void;
}

const REMINDER_TYPES: ReminderType[] = ['Task', 'Activity', 'Festival'];

export const NotificationsModal: React.FC<NotificationsModalProps> = ({
  visible,
  onEditTask,
  onNotify,
  onClose,
}) => {
  const {
    state,
    colors,
    activeFestival,
    toggleTaskDone,
    addReminder,
    toggleReminderDone,
    deleteReminder,
    markAlertsRead,
  } = usePlaniva();
  const accent = activeFestival.accentColor || colors.primary;

  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [type, setType] = useState<ReminderType>('Task');
  const [date, setDate] = useState(addDaysToISO(1));
  const [timeLabel, setTimeLabel] = useState('09:00 AM');
  const [error, setError] = useState('');

  const alerts = useMemo(() => buildSmartAlerts(state), [state]);
  const unreadAlerts = alerts.filter((a) => !a.read);

  const handleSaveReminder = () => {
    if (!title.trim()) {
      setError('Please enter a reminder note.');
      return;
    }
    if (!isValidISODate(date)) {
      setError('Use YYYY-MM-DD format (e.g. 2027-01-05).');
      return;
    }
    addReminder({
      title: title.trim(),
      type,
      date: date.trim(),
      timeLabel: timeLabel.trim() || '09:00 AM',
      done: false,
    });
    setTitle('');
    setDate(addDaysToISO(1));
    setTimeLabel('09:00 AM');
    setError('');
    setShowAddForm(false);
    onNotify?.('Reminder scheduled');
  };

  const handleMarkAllRead = () => {
    if (unreadAlerts.length === 0) return;
    markAlertsRead(unreadAlerts.map((a) => a.id));
    onNotify?.('All reminders marked read');
  };

  return (
    <ModalSheet
      visible={visible}
      title="Reminders & Alerts"
      subtitle={`${unreadAlerts.length} unread • ${state.reminders.filter((r) => !r.done).length} custom reminders`}
      onClose={onClose}
    >
      {/* Top Action Row */}
      <View style={styles.topActions}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => setShowAddForm((prev) => !prev)}
          style={[styles.primaryPill, { backgroundColor: accent }]}
        >
          <Ionicons
            name={showAddForm ? 'close' : 'alarm-outline'}
            size={15}
            color="#FFFFFF"
          />
          <Text style={styles.primaryPillText}>
            {showAddForm ? 'Cancel' : 'New Reminder'}
          </Text>
        </TouchableOpacity>
        {unreadAlerts.length > 0 && (
          <TouchableOpacity
            activeOpacity={0.82}
            onPress={handleMarkAllRead}
            style={[
              styles.secondaryPill,
              { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
            ]}
          >
            <Ionicons
              name="checkmark-done-outline"
              size={15}
              color={colors.textMuted}
            />
            <Text style={[styles.secondaryPillText, { color: colors.text }]}>
              Mark all read
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Add Custom Reminder Form */}
      {showAddForm && (
        <View
          style={[
            styles.formCard,
            { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.formTitle, { color: colors.text }]}>
            Schedule a Reminder
          </Text>
          <TextInput
            value={title}
            onChangeText={(v) => {
              setTitle(v);
              setError('');
            }}
            placeholder="e.g. Confirm soundcheck with band lead"
            placeholderTextColor={colors.textSoft}
            style={[
              styles.input,
              {
                backgroundColor: colors.surface,
                color: colors.text,
                borderColor: colors.border,
              },
            ]}
          />
          <View style={styles.typeRow}>
            {REMINDER_TYPES.map((t) => {
              const active = t === type;
              return (
                <TouchableOpacity
                  key={t}
                  onPress={() => setType(t)}
                  style={[
                    styles.typeChip,
                    {
                      backgroundColor: active ? accent : colors.surface,
                      borderColor: active ? accent : colors.border,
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
                    {t}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <View style={styles.twoCol}>
            <TextInput
              value={date}
              onChangeText={(v) => {
                setDate(v);
                setError('');
              }}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={colors.textSoft}
              style={[
                styles.input,
                styles.half,
                {
                  backgroundColor: colors.surface,
                  color: colors.text,
                  borderColor: colors.border,
                },
              ]}
            />
            <TextInput
              value={timeLabel}
              onChangeText={setTimeLabel}
              placeholder="09:00 AM"
              placeholderTextColor={colors.textSoft}
              style={[
                styles.input,
                styles.half,
                {
                  backgroundColor: colors.surface,
                  color: colors.text,
                  borderColor: colors.border,
                },
              ]}
            />
          </View>
          {error ? (
            <Text style={[styles.errText, { color: colors.danger }]}>
              {error}
            </Text>
          ) : null}
          <TouchableOpacity
            onPress={handleSaveReminder}
            activeOpacity={0.85}
            style={[styles.saveBtn, { backgroundColor: accent }]}
          >
            <Text style={styles.primaryPillText}>Save Reminder</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Smart Deadline & Activity Alerts */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Upcoming Deadline Alerts ({alerts.length})
        </Text>
        {alerts.length === 0 ? (
          <Text style={[styles.emptyText, { color: colors.success }]}>
            No urgent task or milestone deadlines in the next 7 days!
          </Text>
        ) : (
          alerts.map((alert) => {
            const toneColor =
              alert.tone === 'danger'
                ? colors.danger
                : alert.tone === 'warning'
                ? colors.warning
                : accent;
            const toneBg =
              alert.tone === 'danger'
                ? colors.dangerSoft
                : alert.tone === 'warning'
                ? colors.warningSoft
                : `${accent}1A`;
            const iconName =
              alert.kind === 'task'
                ? 'checkbox-outline'
                : alert.kind === 'milestone'
                ? 'flag-outline'
                : 'sparkles-outline';

            return (
              <TouchableOpacity
                key={alert.id}
                activeOpacity={0.85}
                onPress={() => {
                  markAlertsRead([alert.id]);
                  if (alert.kind === 'task') {
                    const task = state.tasks.find(
                      (t) => t.id === alert.entityId
                    );
                    if (task) {
                      onClose();
                      onEditTask(task);
                    }
                  }
                }}
                style={[
                  styles.alertCard,
                  {
                    backgroundColor: colors.surfaceAlt,
                    borderColor: alert.read ? colors.border : toneColor,
                    opacity: alert.read ? 0.72 : 1,
                  },
                ]}
              >
                <View style={[styles.iconBox, { backgroundColor: toneBg }]}>
                  <Ionicons name={iconName} size={17} color={toneColor} />
                </View>
                <View style={styles.cardBody}>
                  <View style={styles.alertHead}>
                    <Text
                      style={[styles.cardTitle, { color: colors.text }]}
                      numberOfLines={1}
                    >
                      {alert.title}
                    </Text>
                    {!alert.read && (
                      <View
                        style={[
                          styles.unreadDot,
                          { backgroundColor: toneColor },
                        ]}
                      />
                    )}
                  </View>
                  <Text style={[styles.cardSub, { color: colors.textMuted }]}>
                    {alert.subtitle}
                  </Text>
                </View>
                {alert.kind === 'task' && (
                  <TouchableOpacity
                    onPress={() => {
                      toggleTaskDone(alert.entityId);
                      markAlertsRead([alert.id]);
                    }}
                    style={[
                      styles.doneBtn,
                      { backgroundColor: colors.successSoft },
                    ]}
                    accessibilityLabel="Mark task completed"
                  >
                    <Ionicons
                      name="checkmark"
                      size={16}
                      color={colors.success}
                    />
                  </TouchableOpacity>
                )}
              </TouchableOpacity>
            );
          })
        )}
      </View>

      {/* Custom Reminders List */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Custom Reminders ({state.reminders.length})
        </Text>
        {state.reminders.length === 0 ? (
          <Text style={[styles.emptyText, { color: colors.textSoft }]}>
            No custom reminders yet. Tap New Reminder above to add one.
          </Text>
        ) : (
          state.reminders.map((rem) => (
            <View
              key={rem.id}
              style={[
                styles.alertCard,
                {
                  backgroundColor: colors.surfaceAlt,
                  borderColor: colors.border,
                  opacity: rem.done ? 0.65 : 1,
                },
              ]}
            >
              <TouchableOpacity
                onPress={() => toggleReminderDone(rem.id)}
                style={[
                  styles.checkBox,
                  rem.done
                    ? {
                        backgroundColor: colors.success,
                        borderColor: colors.success,
                      }
                    : { borderColor: colors.textSoft },
                ]}
              >
                {rem.done && (
                  <Ionicons name="checkmark" size={14} color="#FFFFFF" />
                )}
              </TouchableOpacity>
              <View style={styles.cardBody}>
                <Text
                  style={[
                    styles.cardTitle,
                    {
                      color: rem.done ? colors.textSoft : colors.text,
                      textDecorationLine: rem.done ? 'line-through' : 'none',
                    },
                  ]}
                  numberOfLines={1}
                >
                  {rem.title}
                </Text>
                <Text style={[styles.cardSub, { color: colors.textSoft }]}>
                  {rem.type} • {formatShortDate(rem.date)} at {rem.timeLabel}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => deleteReminder(rem.id)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                accessibilityLabel="Delete reminder"
              >
                <Ionicons
                  name="trash-outline"
                  size={17}
                  color={colors.danger}
                />
              </TouchableOpacity>
            </View>
          ))
        )}
      </View>

      <Text style={[styles.noteText, { color: colors.textSoft }]}>
        Reminders run offline inside Planiva (no external push server required).
      </Text>
    </ModalSheet>
  );
};

const styles = StyleSheet.create({
  topActions: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  primaryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
  },
  primaryPillText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  secondaryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 1,
  },
  secondaryPillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  formCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 13,
    gap: 9,
  },
  formTitle: {
    fontSize: 14,
    fontWeight: '800',
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
  },
  typeRow: {
    flexDirection: 'row',
    gap: 7,
  },
  typeChip: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 7,
    alignItems: 'center',
  },
  twoCol: {
    flexDirection: 'row',
    gap: 8,
  },
  half: {
    flex: 1,
  },
  errText: {
    fontSize: 11,
    fontWeight: '700',
  },
  saveBtn: {
    paddingVertical: 11,
    borderRadius: 12,
    alignItems: 'center',
  },
  section: {
    gap: 8,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
  },
  emptyText: {
    fontSize: 12,
    fontStyle: 'italic',
  },
  alertCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 15,
    padding: 12,
    gap: 10,
  },
  iconBox: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: {
    flex: 1,
    gap: 2,
  },
  alertHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: '700',
    flexShrink: 1,
  },
  unreadDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  cardSub: {
    fontSize: 11,
  },
  doneBtn: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBox: {
    width: 22,
    height: 22,
    borderRadius: 7,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noteText: {
    fontSize: 11,
    textAlign: 'center',
    marginTop: 2,
  },
});
