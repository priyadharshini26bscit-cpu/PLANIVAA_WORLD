import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { usePlaniva } from '../store';
import { EVENT_CATEGORY_META } from '../theme';
import { EVENT_CATEGORIES, EventCategory, FestEvent } from '../types';
import { ConfirmDeleteButton } from './ConfirmDeleteButton';
import { ModalSheet } from './ModalSheet';

interface EventModalProps {
  visible: boolean;
  editingEvent: FestEvent | null;
  onClose: () => void;
}

const DAY_SUGGESTIONS = ['Day 1', 'Day 2', 'Day 3'];

export const EventModal: React.FC<EventModalProps> = ({
  visible,
  editingEvent,
  onClose,
}) => {
  const { colors, activeFestival, addEvent, updateEvent, deleteEvent } =
    usePlaniva();
  const accent = activeFestival.accentColor || colors.primary;

  const [title, setTitle] = useState('');
  const [day, setDay] = useState('Day 1');
  const [time, setTime] = useState('11:00 AM');
  const [venue, setVenue] = useState('');
  const [category, setCategory] = useState<EventCategory>('Cultural');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!visible) return;
    if (editingEvent) {
      setTitle(editingEvent.title);
      setDay(editingEvent.day);
      setTime(editingEvent.time);
      setVenue(editingEvent.venue);
      setCategory(editingEvent.category);
      setNotes(editingEvent.notes);
    } else {
      setTitle('');
      setDay('Day 1');
      setTime('11:00 AM');
      setVenue('');
      setCategory('Cultural');
      setNotes('');
    }
    setError('');
  }, [visible, editingEvent]);

  const handleSave = () => {
    if (!title.trim()) {
      setError('Please enter an event name.');
      return;
    }
    const payload = {
      title: title.trim(),
      day: day.trim() || 'Day 1',
      time: time.trim() || 'TBD',
      venue: venue.trim() || 'Main Campus',
      category,
      notes: notes.trim(),
      saved: editingEvent ? editingEvent.saved : false,
    };

    if (editingEvent) {
      updateEvent({
        ...payload,
        id: editingEvent.id,
        festivalId: editingEvent.festivalId,
      });
    } else {
      addEvent(payload);
    }
    onClose();
  };

  return (
    <ModalSheet
      visible={visible}
      title={editingEvent ? 'Edit Event' : 'Add Event'}
      subtitle={activeFestival.name}
      onClose={onClose}
    >
      <View style={styles.field}>
        <Text style={[styles.label, { color: colors.textMuted }]}>
          Event Title *
        </Text>
        <TextInput
          value={title}
          onChangeText={(v) => {
            setTitle(v);
            setError('');
          }}
          placeholder="e.g. Acoustic Night"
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
        <Text style={[styles.label, { color: colors.textMuted }]}>Day</Text>
        <View style={styles.pillRow}>
          {DAY_SUGGESTIONS.map((d) => {
            const active = day === d;
            return (
              <TouchableOpacity
                key={d}
                onPress={() => setDay(d)}
                style={[
                  styles.pill,
                  {
                    backgroundColor: active ? accent : colors.surfaceAlt,
                    borderColor: active ? accent : colors.border,
                  },
                ]}
              >
                <Text
                  style={{
                    color: active ? '#FFFFFF' : colors.textMuted,
                    fontSize: 13,
                    fontWeight: '600',
                  }}
                >
                  {d}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <View style={styles.twoCol}>
        <View style={[styles.field, styles.half]}>
          <Text style={[styles.label, { color: colors.textMuted }]}>Time</Text>
          <TextInput
            value={time}
            onChangeText={setTime}
            placeholder="05:30 PM"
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
          <Text style={[styles.label, { color: colors.textMuted }]}>Venue</Text>
          <TextInput
            value={venue}
            onChangeText={setVenue}
            placeholder="Amphitheatre"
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
          Category
        </Text>
        <View style={styles.wrapRow}>
          {EVENT_CATEGORIES.map((cat) => {
            const active = cat === category;
            const meta = EVENT_CATEGORY_META[cat];
            return (
              <TouchableOpacity
                key={cat}
                onPress={() => setCategory(cat)}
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
                    fontSize: 12,
                    fontWeight: '700',
                  }}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <View style={styles.field}>
        <Text style={[styles.label, { color: colors.textMuted }]}>Notes</Text>
        <TextInput
          value={notes}
          onChangeText={setNotes}
          placeholder="Optional soundcheck, team check-in, or rules"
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

      {error ? (
        <Text style={[styles.errorText, { color: colors.danger }]}>{error}</Text>
      ) : null}

      <TouchableOpacity
        onPress={handleSave}
        activeOpacity={0.85}
        style={[styles.saveBtn, { backgroundColor: accent }]}
      >
        <Text style={styles.saveText}>
          {editingEvent ? 'Save Changes' : 'Add to Schedule'}
        </Text>
      </TouchableOpacity>

      {editingEvent && (
        <ConfirmDeleteButton
          label="Delete event"
          onConfirm={() => {
            deleteEvent(editingEvent.id);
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
    minHeight: 72,
    textAlignVertical: 'top',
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
  wrapRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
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
