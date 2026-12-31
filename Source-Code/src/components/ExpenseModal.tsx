import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { usePlaniva } from '../store';
import { EXPENSE_CATEGORY_META } from '../theme';
import { EXPENSE_CATEGORIES, Expense, ExpenseCategory } from '../types';
import { ConfirmDeleteButton } from './ConfirmDeleteButton';
import { ModalSheet } from './ModalSheet';

interface ExpenseModalProps {
  visible: boolean;
  editingExpense: Expense | null;
  onClose: () => void;
}

export const ExpenseModal: React.FC<ExpenseModalProps> = ({
  visible,
  editingExpense,
  onClose,
}) => {
  const { colors, activeFestival, addExpense, updateExpense, deleteExpense } =
    usePlaniva();
  const accent = activeFestival.accentColor || colors.primary;

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('Stage');
  const [paidBy, setPaidBy] = useState('Me');
  const [dateLabel, setDateLabel] = useState('Today');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!visible) return;
    if (editingExpense) {
      setTitle(editingExpense.title);
      setAmount(String(editingExpense.amount));
      setCategory(editingExpense.category);
      setPaidBy(editingExpense.paidBy);
      setDateLabel(editingExpense.dateLabel);
    } else {
      setTitle('');
      setAmount('');
      setCategory('Stage');
      setPaidBy('Me');
      setDateLabel('Today');
    }
    setError('');
  }, [visible, editingExpense]);

  const handleSave = () => {
    if (!title.trim()) {
      setError('Please enter an expense title.');
      return;
    }
    const parsedAmount = Number(amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError('Please enter a valid amount greater than 0.');
      return;
    }

    const payload = {
      title: title.trim(),
      amount: Math.round(parsedAmount * 100) / 100,
      category,
      paidBy: paidBy.trim() || 'Club Fund',
      dateLabel: dateLabel.trim() || 'Today',
    };

    if (editingExpense) {
      updateExpense({
        ...payload,
        id: editingExpense.id,
        festivalId: editingExpense.festivalId,
      });
    } else {
      addExpense(payload);
    }
    onClose();
  };

  return (
    <ModalSheet
      visible={visible}
      title={editingExpense ? 'Edit Expense' : 'Add Expense'}
      subtitle={activeFestival.name}
      onClose={onClose}
    >
      <View style={styles.field}>
        <Text style={[styles.label, { color: colors.textMuted }]}>
          What was it for? *
        </Text>
        <TextInput
          value={title}
          onChangeText={(v) => {
            setTitle(v);
            setError('');
          }}
          placeholder="e.g. Banner printing"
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
            Amount ({activeFestival.currency}) *
          </Text>
          <TextInput
            value={amount}
            onChangeText={(v) => {
              setAmount(v);
              setError('');
            }}
            keyboardType="numeric"
            placeholder="1200"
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
          <Text style={[styles.label, { color: colors.textMuted }]}>
            Paid By
          </Text>
          <TextInput
            value={paidBy}
            onChangeText={setPaidBy}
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
      </View>

      <View style={styles.field}>
        <Text style={[styles.label, { color: colors.textMuted }]}>
          Category
        </Text>
        <View style={styles.wrapRow}>
          {EXPENSE_CATEGORIES.map((cat) => {
            const active = cat === category;
            const meta = EXPENSE_CATEGORY_META[cat];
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
        <Text style={[styles.label, { color: colors.textMuted }]}>
          Status / Date
        </Text>
        <TextInput
          value={dateLabel}
          onChangeText={setDateLabel}
          placeholder="Today, Planned, Booked..."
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

      {error ? (
        <Text style={[styles.errorText, { color: colors.danger }]}>{error}</Text>
      ) : null}

      <TouchableOpacity
        onPress={handleSave}
        activeOpacity={0.85}
        style={[styles.saveBtn, { backgroundColor: accent }]}
      >
        <Text style={styles.saveText}>
          {editingExpense ? 'Save Changes' : 'Add Expense'}
        </Text>
      </TouchableOpacity>

      {editingExpense && (
        <ConfirmDeleteButton
          label="Delete expense"
          onConfirm={() => {
            deleteExpense(editingExpense.id);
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
