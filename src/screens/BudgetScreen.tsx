import React, { useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { EmptyState } from '../components/EmptyState';
import { FilterChips } from '../components/FilterChips';
import { ProgressBar } from '../components/ProgressBar';
import { usePlaniva } from '../store';
import { EXPENSE_CATEGORY_META } from '../theme';
import { EXPENSE_CATEGORIES, Expense, ExpenseCategory } from '../types';
import { formatCurrency } from '../utils';

interface BudgetScreenProps {
  onAddExpense: () => void;
  onEditExpense: (expense: Expense) => void;
  onEditFestival: () => void;
}

type ExpenseFilter = 'All' | ExpenseCategory;

export const BudgetScreen: React.FC<BudgetScreenProps> = ({
  onAddExpense,
  onEditExpense,
  onEditFestival,
}) => {
  const {
    colors,
    activeFestival,
    festivalExpenses,
    totalSpent,
    updateFestival,
  } = usePlaniva();
  const accent = activeFestival.accentColor || colors.primary;

  const [selectedCategory, setSelectedCategory] =
    useState<ExpenseFilter>('All');

  const remaining = activeFestival.budgetLimit - totalSpent;
  const overBudget = remaining < 0;
  const spentRatio =
    activeFestival.budgetLimit > 0 ? totalSpent / activeFestival.budgetLimit : 0;
  const perMember =
    activeFestival.teamSize > 0 ? totalSpent / activeFestival.teamSize : totalSpent;

  const categoryTotals = useMemo(() => {
    const map = new Map<ExpenseCategory, number>();
    festivalExpenses.forEach((exp) => {
      map.set(exp.category, (map.get(exp.category) ?? 0) + exp.amount);
    });
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [festivalExpenses]);

  const filteredExpenses = useMemo(() => {
    if (selectedCategory === 'All') return festivalExpenses;
    return festivalExpenses.filter((e) => e.category === selectedCategory);
  }, [festivalExpenses, selectedCategory]);

  const adjustTeamSize = (delta: number) => {
    const next = Math.max(1, Math.min(200, activeFestival.teamSize + delta));
    updateFestival({ ...activeFestival, teamSize: next });
  };

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.content}
    >
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.title, { color: colors.text }]}>Budget</Text>
          <Text style={[styles.subtitle, { color: colors.textSoft }]}>
            Track club funds & split costs fairly
          </Text>
        </View>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={onAddExpense}
          style={[styles.addBtn, { backgroundColor: accent }]}
        >
          <Ionicons name="add" size={18} color="#FFFFFF" />
          <Text style={styles.addBtnText}>Add</Text>
        </TouchableOpacity>
      </View>

      {/* Main Budget Summary */}
      <View
        style={[
          styles.summaryCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.summaryTop}>
          <View>
            <Text style={[styles.summaryLabel, { color: colors.textSoft }]}>
              TOTAL SPENT
            </Text>
            <Text style={[styles.summaryAmount, { color: colors.text }]}>
              {formatCurrency(totalSpent, activeFestival.currency)}
            </Text>
          </View>
          <TouchableOpacity
            onPress={onEditFestival}
            style={[
              styles.limitBadge,
              { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.limitLabel, { color: colors.textSoft }]}>
              Limit
            </Text>
            <Text style={[styles.limitValue, { color: colors.text }]}>
              {formatCurrency(activeFestival.budgetLimit, activeFestival.currency)}
            </Text>
          </TouchableOpacity>
        </View>

        <ProgressBar
          progress={spentRatio}
          trackColor={colors.surfaceAlt}
          fillColor={overBudget ? colors.danger : accent}
          height={10}
        />

        <View style={styles.summaryFooter}>
          <Text
            style={{
              fontSize: 13,
              fontWeight: '700',
              color: overBudget ? colors.danger : colors.success,
            }}
          >
            {overBudget
              ? `${formatCurrency(Math.abs(remaining), activeFestival.currency)} over budget`
              : `${formatCurrency(remaining, activeFestival.currency)} remaining`}
          </Text>
          <Text style={[styles.pctText, { color: colors.textSoft }]}>
            {activeFestival.budgetLimit > 0
              ? `${Math.round(spentRatio * 100)}% used`
              : 'Set limit'}
          </Text>
        </View>
      </View>

      {/* Team Split Calculator */}
      <View
        style={[
          styles.splitCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.splitLeft}>
          <Text style={[styles.summaryLabel, { color: colors.textSoft }]}>
            SPLIT PER STUDENT
          </Text>
          <Text style={[styles.splitAmount, { color: accent }]}>
            {formatCurrency(perMember, activeFestival.currency)}
          </Text>
          <Text style={[styles.splitHint, { color: colors.textMuted }]}>
            across {activeFestival.teamSize}{' '}
            {activeFestival.teamSize === 1 ? 'member' : 'members'}
          </Text>
        </View>
        <View style={styles.stepper}>
          <TouchableOpacity
            onPress={() => adjustTeamSize(-1)}
            style={[
              styles.stepBtn,
              { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
            ]}
            accessibilityLabel="Decrease team size"
          >
            <Ionicons name="remove" size={18} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.stepValue, { color: colors.text }]}>
            {activeFestival.teamSize}
          </Text>
          <TouchableOpacity
            onPress={() => adjustTeamSize(1)}
            style={[
              styles.stepBtn,
              { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
            ]}
            accessibilityLabel="Increase team size"
          >
            <Ionicons name="add" size={18} color={colors.text} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Category Breakdown */}
      {categoryTotals.length > 0 && (
        <View
          style={[
            styles.breakdownCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Spending Breakdown
          </Text>
          <View style={styles.breakdownBar}>
            {categoryTotals.map(([cat, amount]) => {
              const meta = EXPENSE_CATEGORY_META[cat];
              const pct = totalSpent > 0 ? (amount / totalSpent) * 100 : 0;
              return (
                <View
                  key={cat}
                  style={{
                    width: `${Math.max(pct, 2)}%`,
                    height: 10,
                    backgroundColor: meta.color,
                  }}
                />
              );
            })}
          </View>
          <View style={styles.legendWrap}>
            {categoryTotals.map(([cat, amount]) => {
              const meta = EXPENSE_CATEGORY_META[cat];
              return (
                <View key={cat} style={styles.legendItem}>
                  <View
                    style={[
                      styles.legendDot,
                      { backgroundColor: meta.color },
                    ]}
                  />
                  <Text
                    style={[styles.legendText, { color: colors.textMuted }]}
                  >
                    {cat} • {formatCurrency(amount, activeFestival.currency)}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>
      )}

      {/* Filter Chips */}
      <FilterChips
        options={['All', ...EXPENSE_CATEGORIES] as ExpenseFilter[]}
        selected={selectedCategory}
        onSelect={setSelectedCategory}
      />

      {/* Expense Items */}
      {filteredExpenses.length === 0 ? (
        <EmptyState
          icon="wallet-outline"
          title="No expenses yet"
          subtitle={
            festivalExpenses.length === 0
              ? 'Log stage rentals, posters, food stalls, or prizes to stay within your student budget.'
              : 'No expenses logged in this category.'
          }
          actionLabel="Add Expense"
          onAction={onAddExpense}
        />
      ) : (
        <View style={styles.listGap}>
          {filteredExpenses.map((exp) => {
            const meta = EXPENSE_CATEGORY_META[exp.category];
            return (
              <TouchableOpacity
                key={exp.id}
                activeOpacity={0.85}
                onPress={() => onEditExpense(exp)}
                style={[
                  styles.expenseCard,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ]}
              >
                <View
                  style={[
                    styles.expIcon,
                    { backgroundColor: `${meta.color}1C` },
                  ]}
                >
                  <Ionicons
                    name={
                      meta.icon as React.ComponentProps<typeof Ionicons>['name']
                    }
                    size={18}
                    color={meta.color}
                  />
                </View>
                <View style={styles.expBody}>
                  <Text
                    style={[styles.expTitle, { color: colors.text }]}
                    numberOfLines={1}
                  >
                    {exp.title}
                  </Text>
                  <Text
                    style={[styles.expMeta, { color: colors.textSoft }]}
                    numberOfLines={1}
                  >
                    {exp.category} • {exp.paidBy} • {exp.dateLabel}
                  </Text>
                </View>
                <Text style={[styles.expAmount, { color: colors.text }]}>
                  {formatCurrency(exp.amount, activeFestival.currency)}
                </Text>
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
  summaryCard: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 16,
    gap: 12,
  },
  summaryTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  summaryAmount: {
    fontSize: 28,
    fontWeight: '900',
    marginTop: 2,
  },
  limitBadge: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 7,
    alignItems: 'flex-end',
  },
  limitLabel: {
    fontSize: 10,
    fontWeight: '600',
  },
  limitValue: {
    fontSize: 14,
    fontWeight: '800',
  },
  summaryFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pctText: {
    fontSize: 12,
    fontWeight: '600',
  },
  splitCard: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  splitLeft: {
    gap: 2,
  },
  splitAmount: {
    fontSize: 22,
    fontWeight: '800',
  },
  splitHint: {
    fontSize: 12,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  stepBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepValue: {
    fontSize: 16,
    fontWeight: '800',
    minWidth: 24,
    textAlign: 'center',
  },
  breakdownCard: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 15,
    gap: 10,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  breakdownBar: {
    flexDirection: 'row',
    borderRadius: 6,
    overflow: 'hidden',
    height: 10,
  },
  legendWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 11,
    fontWeight: '600',
  },
  listGap: {
    gap: 9,
  },
  expenseCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 16,
    padding: 13,
    gap: 12,
  },
  expIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  expBody: {
    flex: 1,
    gap: 2,
  },
  expTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  expMeta: {
    fontSize: 12,
  },
  expAmount: {
    fontSize: 15,
    fontWeight: '800',
  },
});
