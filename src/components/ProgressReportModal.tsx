import React, { useEffect, useMemo, useState } from 'react';
import {
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { usePlaniva } from '../store';
import {
  compareTasksByDate,
  formatCurrency,
  formatShortDate,
  getDeadlineBadge,
  getTaskStatusMeta,
} from '../utils';
import { ModalSheet } from './ModalSheet';
import { ProgressBar } from './ProgressBar';

interface ProgressReportModalProps {
  visible: boolean;
  initialFestivalId?: string | 'all';
  onClose: () => void;
}

export const ProgressReportModal: React.FC<ProgressReportModalProps> = ({
  visible,
  initialFestivalId = 'all',
  onClose,
}) => {
  const { state, colors, activeFestival } = usePlaniva();
  const [scopeId, setScopeId] = useState<string>('all');

  useEffect(() => {
    if (visible) {
      setScopeId(initialFestivalId);
    }
  }, [visible, initialFestivalId]);

  const scopedFestivals = useMemo(
    () =>
      scopeId === 'all'
        ? state.festivals
        : state.festivals.filter((f) => f.id === scopeId),
    [state.festivals, scopeId]
  );

  const report = useMemo(() => {
    const allowedIds = new Set(scopedFestivals.map((f) => f.id));
    const tasks = state.tasks.filter((t) => allowedIds.has(t.festivalId));
    const completed = tasks.filter((t) => t.done).sort(compareTasksByDate);
    const pending = tasks.filter((t) => !t.done).sort(compareTasksByDate);
    const overdue = pending.filter(
      (t) => getTaskStatusMeta(t).label === 'Overdue'
    );
    const events = state.events.filter((e) => allowedIds.has(e.festivalId));
    const milestones = state.milestones.filter((m) =>
      allowedIds.has(m.festivalId)
    );
    const doneMilestones = milestones.filter(
      (m) => m.status === 'Completed'
    ).length;
    const totalBudget = scopedFestivals.reduce(
      (s, f) => s + f.budgetLimit,
      0
    );
    const totalSpent = state.expenses
      .filter((x) => allowedIds.has(x.festivalId))
      .reduce((s, x) => s + x.amount, 0);
    const completionPct =
      tasks.length > 0 ? Math.round((completed.length / tasks.length) * 100) : 0;

    const statusBadge =
      tasks.length === 0
        ? { label: 'No Tasks', color: colors.textSoft, bg: colors.surfaceAlt }
        : completionPct === 100
        ? { label: 'Completed', color: colors.success, bg: colors.successSoft }
        : overdue.length > 0
        ? { label: 'Needs Attention', color: colors.danger, bg: colors.dangerSoft }
        : completionPct >= 65
        ? { label: 'Almost Ready', color: colors.success, bg: colors.successSoft }
        : { label: 'In Progress', color: colors.warning, bg: colors.warningSoft };

    return {
      tasks,
      completed,
      pending,
      overdue,
      eventsCount: events.length,
      milestonesCount: milestones.length,
      doneMilestones,
      totalBudget,
      totalSpent,
      completionPct,
      completionRatio: tasks.length > 0 ? completed.length / tasks.length : 0,
      statusBadge,
    };
  }, [scopedFestivals, state.tasks, state.events, state.milestones, state.expenses, colors]);

  const festivalLookup = useMemo(() => {
    const map = new Map<string, { name: string; color: string }>();
    state.festivals.forEach((f) =>
      map.set(f.id, { name: f.name, color: f.accentColor })
    );
    return map;
  }, [state.festivals]);

  const reportTitle =
    scopeId === 'all'
      ? 'All Festivals Report'
      : scopedFestivals[0]?.name ?? activeFestival.name;

  const currencySymbol = scopedFestivals[0]?.currency ?? activeFestival.currency;
  const accent =
    scopeId === 'all'
      ? activeFestival.accentColor || colors.primary
      : scopedFestivals[0]?.accentColor || colors.primary;

  const generatedLabel = useMemo(() => {
    return new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }, []);

  const handleShare = async () => {
    const lines: string[] = [
      `Planiva Festival Progress Report — ${reportTitle}`,
      `Generated: ${generatedLabel}`,
      `Status: ${report.statusBadge.label} (${report.completionPct}% tasks complete)`,
      '',
      `Summary:`,
      `- Completed Tasks: ${report.completed.length}`,
      `- Pending Tasks: ${report.pending.length} (${report.overdue.length} overdue)`,
      `- Events Scheduled: ${report.eventsCount}`,
      `- Milestones Done: ${report.doneMilestones}/${report.milestonesCount}`,
      `- Budget Used: ${formatCurrency(report.totalSpent, currencySymbol)} / ${formatCurrency(report.totalBudget, currencySymbol)}`,
      '',
      `Completed Tasks (${report.completed.length}):`,
      ...(report.completed.length > 0
        ? report.completed.map((t) => `  [x] ${t.title} (${t.assignee})`)
        : ['  None yet']),
      '',
      `Pending Tasks (${report.pending.length}):`,
      ...(report.pending.length > 0
        ? report.pending.map((t) => {
            const d = getDeadlineBadge(t.dueDate, t.dueLabel, false).text;
            return `  [ ] ${t.title} — ${d} (${t.assignee})`;
          })
        : ['  All tasks complete!']),
    ];

    try {
      await Share.share({
        title: `Planiva Report — ${reportTitle}`,
        message: lines.join('\n'),
      });
    } catch {
      // Ignore user cancel / unsupported environment errors.
    }
  };

  return (
    <ModalSheet
      visible={visible}
      title="Progress Report"
      subtitle={`Generated ${generatedLabel}`}
      onClose={onClose}
    >
      {/* Scope Picker */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scopeRow}
      >
        <TouchableOpacity
          onPress={() => setScopeId('all')}
          style={[
            styles.scopePill,
            {
              backgroundColor:
                scopeId === 'all' ? accent : colors.surfaceAlt,
              borderColor: scopeId === 'all' ? accent : colors.border,
            },
          ]}
        >
          <Text
            style={{
              fontSize: 12,
              fontWeight: '700',
              color: scopeId === 'all' ? '#FFFFFF' : colors.textMuted,
            }}
          >
            All Festivals
          </Text>
        </TouchableOpacity>
        {state.festivals.map((fest) => {
          const active = scopeId === fest.id;
          return (
            <TouchableOpacity
              key={fest.id}
              onPress={() => setScopeId(fest.id)}
              style={[
                styles.scopePill,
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

      {/* Hero Summary Card */}
      <View
        style={[
          styles.heroCard,
          { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
        ]}
      >
        <View style={styles.heroTop}>
          <Text style={[styles.heroTitle, { color: colors.text }]} numberOfLines={1}>
            {reportTitle}
          </Text>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: report.statusBadge.bg },
            ]}
          >
            <Text
              style={[
                styles.statusBadgeText,
                { color: report.statusBadge.color },
              ]}
            >
              {report.statusBadge.label}
            </Text>
          </View>
        </View>
        <Text style={[styles.heroPct, { color: accent }]}>
          {report.completionPct}% Complete
        </Text>
        <ProgressBar
          progress={report.completionRatio}
          trackColor={colors.border}
          fillColor={report.completionPct === 100 ? colors.success : accent}
          height={10}
        />

        {/* 4 KPI Tiles */}
        <View style={styles.kpiRow}>
          <View style={styles.kpiItem}>
            <Text style={[styles.kpiNum, { color: colors.success }]}>
              {report.completed.length}
            </Text>
            <Text style={[styles.kpiLbl, { color: colors.textSoft }]}>
              Completed
            </Text>
          </View>
          <View style={styles.kpiItem}>
            <Text style={[styles.kpiNum, { color: colors.warning }]}>
              {report.pending.length}
            </Text>
            <Text style={[styles.kpiLbl, { color: colors.textSoft }]}>
              Pending
            </Text>
          </View>
          <View style={styles.kpiItem}>
            <Text style={[styles.kpiNum, { color: colors.danger }]}>
              {report.overdue.length}
            </Text>
            <Text style={[styles.kpiLbl, { color: colors.textSoft }]}>
              Overdue
            </Text>
          </View>
          <View style={styles.kpiItem}>
            <Text style={[styles.kpiNum, { color: colors.text }]}>
              {report.doneMilestones}/{report.milestonesCount}
            </Text>
            <Text style={[styles.kpiLbl, { color: colors.textSoft }]}>
              Milestones
            </Text>
          </View>
        </View>
      </View>

      {/* Per-Festival Breakdown (All Festivals mode) */}
      {scopeId === 'all' && state.festivals.length > 1 && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            By Festival
          </Text>
          {state.festivals.map((fest) => {
            const fTasks = state.tasks.filter((t) => t.festivalId === fest.id);
            const fDone = fTasks.filter((t) => t.done).length;
            const fPend = fTasks.length - fDone;
            const fRatio = fTasks.length > 0 ? fDone / fTasks.length : 0;
            return (
              <View
                key={fest.id}
                style={[
                  styles.festRow,
                  {
                    backgroundColor: colors.surfaceAlt,
                    borderColor: colors.border,
                  },
                ]}
              >
                <View style={styles.festRowTop}>
                  <Text
                    style={[styles.festRowName, { color: colors.text }]}
                    numberOfLines={1}
                  >
                    {fest.name}
                  </Text>
                  <Text
                    style={[styles.festRowPct, { color: fest.accentColor }]}
                  >
                    {Math.round(fRatio * 100)}%
                  </Text>
                </View>
                <ProgressBar
                  progress={fRatio}
                  trackColor={colors.border}
                  fillColor={fest.accentColor}
                  height={6}
                />
                <Text style={[styles.festRowSub, { color: colors.textSoft }]}>
                  {formatShortDate(fest.date)} • {fDone} completed • {fPend}{' '}
                  pending
                </Text>
              </View>
            );
          })}
        </View>
      )}

      {/* Pending Tasks Section */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Pending Tasks ({report.pending.length})
        </Text>
        {report.pending.length === 0 ? (
          <Text style={[styles.emptyLine, { color: colors.success }]}>
            All tasks are complete! Ready for festival day.
          </Text>
        ) : (
          report.pending.map((task) => {
            const fest = festivalLookup.get(task.festivalId);
            const deadline = getDeadlineBadge(
              task.dueDate,
              task.dueLabel,
              false
            );
            const isOverdue = deadline.tone === 'danger';
            return (
              <View
                key={task.id}
                style={[
                  styles.taskRow,
                  {
                    backgroundColor: colors.surfaceAlt,
                    borderColor: isOverdue ? colors.danger : colors.border,
                  },
                ]}
              >
                <Ionicons
                  name={isOverdue ? 'alert-circle' : 'time-outline'}
                  size={16}
                  color={isOverdue ? colors.danger : colors.warning}
                />
                <View style={styles.taskBody}>
                  <Text style={[styles.taskTitle, { color: colors.text }]}>
                    {task.title}
                  </Text>
                  <Text style={[styles.taskMeta, { color: colors.textSoft }]}>
                    {scopeId === 'all' && fest ? `${fest.name} • ` : ''}
                    {deadline.text} • {task.assignee}
                  </Text>
                </View>
              </View>
            );
          })
        )}
      </View>

      {/* Completed Tasks Section */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Completed Tasks ({report.completed.length})
        </Text>
        {report.completed.length === 0 ? (
          <Text style={[styles.emptyLine, { color: colors.textSoft }]}>
            No completed tasks yet. Check off tasks as your team finishes them.
          </Text>
        ) : (
          report.completed.map((task) => {
            const fest = festivalLookup.get(task.festivalId);
            return (
              <View
                key={task.id}
                style={[
                  styles.taskRow,
                  {
                    backgroundColor: colors.surfaceAlt,
                    borderColor: colors.border,
                    opacity: 0.85,
                  },
                ]}
              >
                <Ionicons
                  name="checkmark-circle"
                  size={16}
                  color={colors.success}
                />
                <View style={styles.taskBody}>
                  <Text
                    style={[
                      styles.taskTitle,
                      {
                        color: colors.textMuted,
                        textDecorationLine: 'line-through',
                      },
                    ]}
                  >
                    {task.title}
                  </Text>
                  <Text style={[styles.taskMeta, { color: colors.textSoft }]}>
                    {scopeId === 'all' && fest ? `${fest.name} • ` : ''}
                    {task.assignee}
                  </Text>
                </View>
              </View>
            );
          })
        )}
      </View>

      {/* Share Report Button */}
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={handleShare}
        style={[styles.shareBtn, { backgroundColor: accent }]}
      >
        <Ionicons name="share-social-outline" size={18} color="#FFFFFF" />
        <Text style={styles.shareBtnText}>Share Progress Report</Text>
      </TouchableOpacity>
    </ModalSheet>
  );
};

const styles = StyleSheet.create({
  scopeRow: {
    gap: 8,
  },
  scopePill: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  heroCard: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 15,
    gap: 9,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  heroTitle: {
    fontSize: 16,
    fontWeight: '800',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusBadgeText: {
    fontSize: 10,
    fontWeight: '800',
  },
  heroPct: {
    fontSize: 22,
    fontWeight: '900',
  },
  kpiRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  kpiItem: {
    alignItems: 'center',
    flex: 1,
    gap: 2,
  },
  kpiNum: {
    fontSize: 18,
    fontWeight: '900',
  },
  kpiLbl: {
    fontSize: 10,
    fontWeight: '600',
  },
  section: {
    gap: 8,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
  },
  festRow: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    gap: 6,
  },
  festRowTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  festRowName: {
    fontSize: 13,
    fontWeight: '700',
    flex: 1,
  },
  festRowPct: {
    fontSize: 13,
    fontWeight: '800',
  },
  festRowSub: {
    fontSize: 11,
    fontWeight: '600',
  },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderWidth: 1,
    borderRadius: 13,
    padding: 11,
    gap: 9,
  },
  taskBody: {
    flex: 1,
    gap: 2,
  },
  taskTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  taskMeta: {
    fontSize: 11,
  },
  emptyLine: {
    fontSize: 12,
    fontStyle: 'italic',
  },
  shareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 4,
  },
  shareBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
});
