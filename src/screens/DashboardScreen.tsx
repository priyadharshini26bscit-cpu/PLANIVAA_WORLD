import React, { useMemo, useState } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../auth/AuthContext';
import { EmptyState } from '../components/EmptyState';
import { FilterChips } from '../components/FilterChips';
import { ProgressBar } from '../components/ProgressBar';
import { SearchBar } from '../components/SearchBar';
import { UpcomingActivitiesCard } from '../components/UpcomingActivitiesCard';
import { getFestivalCoverImage } from '../festivalImages';
import { usePlaniva } from '../store';
import {
  FESTIVAL_CATEGORY_META,
  MILESTONE_STATUS_META,
  PRIORITY_META,
} from '../theme';
import {
  FESTIVAL_CATEGORIES,
  Festival,
  FestEvent,
  FestTask,
  FestivalCategory,
  Milestone,
  TabKey,
  TaskPriority,
} from '../types';
import {
  compareTasksByDate,
  formatCountdownLabel,
  formatCurrency,
  formatShortDate,
  getDeadlineBadge,
  getTaskStatusMeta,
} from '../utils';

interface DashboardScreenProps {
  onNavigate: (tab: TabKey) => void;
  onOpenFestivals: () => void;
  onEditFestival: (festival: Festival) => void;
  onDeleteFestival: (festival: Festival) => void;
  onAddEvent: () => void;
  onEditEvent: (event: FestEvent) => void;
  onAddTask: () => void;
  onEditTask: (task: FestTask) => void;
  onOpenFestivalInfo: (festival: Festival) => void;
  onOpenFestivalDetails: (festival: Festival) => void;
  onOpenCalendar: () => void;
  onOpenReport: () => void;
  onOpenActivities: () => void;
  onAddMilestone: () => void;
  onEditMilestone: (milestone: Milestone) => void;
}

type ScopeMode = 'all' | 'active';
type TaskStatusFilter = 'All' | 'Pending' | 'Done';

export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  onNavigate,
  onOpenFestivals,
  onEditFestival,
  onDeleteFestival,
  onAddEvent,
  onEditEvent,
  onAddTask,
  onEditTask,
  onOpenFestivalInfo,
  onOpenFestivalDetails,
  onOpenCalendar,
  onOpenReport,
  onOpenActivities,
  onAddMilestone,
  onEditMilestone,
}) => {
  const {
    state,
    colors,
    activeFestival,
    setActiveFestival,
    toggleFestivalFavorite,
    toggleTaskDone,
    cycleMilestoneStatus,
  } = usePlaniva();
  const { user } = useAuth();

  const accent = activeFestival.accentColor || colors.primary;
  const heroBg = state.themeMode === 'dark' ? '#251F4E' : '#1E1B4B';
  const firstName = state.settings.showNameInGreetings
    ? user?.name.trim().split(/\s+/)[0] ?? ''
    : '';

  const [scope, setScope] = useState<ScopeMode>('all');
  const [taskFilter, setTaskFilter] = useState<TaskStatusFilter>('All');
  const [festSearch, setFestSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<
    'All' | FestivalCategory
  >('All');

  const filteredPlans = useMemo(() => {
    const q = festSearch.trim().toLowerCase();
    return state.festivals.filter((f) => {
      if (categoryFilter !== 'All' && f.category !== categoryFilter) {
        return false;
      }
      if (q) {
        const hay = `${f.name} ${f.category} ${f.campus} ${f.tagline}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [state.festivals, categoryFilter, festSearch]);

  const scopedTasks = useMemo(
    () =>
      scope === 'all'
        ? state.tasks
        : state.tasks.filter((t) => t.festivalId === activeFestival.id),
    [scope, state.tasks, activeFestival.id]
  );

  const scopedMilestones = useMemo(
    () =>
      (scope === 'all'
        ? state.milestones
        : state.milestones.filter((m) => m.festivalId === activeFestival.id)
      )
        .slice()
        .sort((a, b) => a.targetDate.localeCompare(b.targetDate)),
    [scope, state.milestones, activeFestival.id]
  );

  const overallStats = useMemo(() => {
    const totalTasks = state.tasks.length;
    const doneTasks = state.tasks.filter((t) => t.done).length;
    const pendingTasks = totalTasks - doneTasks;
    const totalBudget = state.festivals.reduce((s, f) => s + f.budgetLimit, 0);
    const totalSpent = state.expenses.reduce((s, e) => s + e.amount, 0);
    return {
      festivalsCount: state.festivals.length,
      eventsCount: state.events.length,
      totalTasks,
      doneTasks,
      pendingTasks,
      taskPct: totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0,
      taskRatio: totalTasks > 0 ? doneTasks / totalTasks : 0,
      totalBudget,
      totalSpent,
      budgetPct:
        totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0,
    };
  }, [state.festivals, state.events, state.tasks, state.expenses]);

  const festivalMap = useMemo(() => {
    const map = new Map<string, { name: string; color: string }>();
    state.festivals.forEach((f) =>
      map.set(f.id, { name: f.name, color: f.accentColor })
    );
    return map;
  }, [state.festivals]);

  const priorityStats = useMemo(() => {
    const list: TaskPriority[] = ['High', 'Medium', 'Low'];
    const total = scopedTasks.length;
    return list.map((priority) => {
      const group = scopedTasks.filter((t) => t.priority === priority);
      const done = group.filter((t) => t.done).length;
      const pending = group.length - done;
      return {
        priority,
        count: group.length,
        done,
        pending,
        sharePct: total > 0 ? (group.length / total) * 100 : 0,
      };
    });
  }, [scopedTasks]);

  const visibleTasks = useMemo(() => {
    const rank = { High: 0, Medium: 1, Low: 2 };
    return scopedTasks
      .filter((t) => {
        if (taskFilter === 'Pending' && t.done) return false;
        if (taskFilter === 'Done' && !t.done) return false;
        return true;
      })
      .sort((a, b) => {
        const byDate = compareTasksByDate(a, b);
        if (byDate !== 0) return byDate;
        return rank[a.priority] - rank[b.priority];
      });
  }, [scopedTasks, taskFilter]);

  const handleOpenFestivalPlan = (festivalId: string, tab: TabKey) => {
    setActiveFestival(festivalId);
    onNavigate(tab);
  };

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.content}
    >
      {/* Header Row */}
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.title, { color: colors.text }]}>Dashboard</Text>
          <Text style={[styles.subtitle, { color: colors.textSoft }]}>
            {firstName ? `${firstName}'s ` : ''}festival plans & task progress
          </Text>
        </View>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={onOpenFestivals}
          style={[styles.newBtn, { backgroundColor: accent }]}
        >
          <Ionicons name="add" size={17} color="#FFFFFF" />
          <Text style={styles.newBtnText}>New Fest</Text>
        </TouchableOpacity>
      </View>

      {/* Overall Progress Hero Card */}
      <View style={[styles.heroCard, { backgroundColor: heroBg }]}>
        <View style={[styles.heroOrb, { backgroundColor: `${accent}48` }]} />
        <View style={styles.heroTop}>
          <View style={styles.heroLabelWrap}>
            <Ionicons name="trending-up" size={15} color="#34D399" />
            <Text style={styles.heroEyebrow}>OVERALL TASK PROGRESS</Text>
          </View>
          <View style={styles.heroPctBadge}>
            <Text style={styles.heroPctText}>{overallStats.taskPct}%</Text>
          </View>
        </View>

        <Text style={styles.heroCount}>
          {overallStats.doneTasks} of {overallStats.totalTasks} tasks complete
        </Text>
        <Text style={styles.heroSub}>
          Across {overallStats.festivalsCount}{' '}
          {overallStats.festivalsCount === 1 ? 'festival plan' : 'festival plans'}{' '}
          • {overallStats.pendingTasks} remaining
        </Text>

        <View style={styles.heroBar}>
          <ProgressBar
            progress={overallStats.taskRatio}
            trackColor="rgba(255,255,255,0.18)"
            fillColor="#34D399"
            height={10}
          />
        </View>

        <View style={styles.heroQuickRow}>
          <TouchableOpacity
            onPress={onAddEvent}
            activeOpacity={0.82}
            style={styles.heroActionPill}
          >
            <Ionicons name="calendar-outline" size={14} color="#FFFFFF" />
            <Text style={styles.heroActionText}>+ Event</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={onAddTask}
            activeOpacity={0.82}
            style={styles.heroActionPill}
          >
            <Ionicons name="checkbox-outline" size={14} color="#FFFFFF" />
            <Text style={styles.heroActionText}>+ Task</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={onOpenCalendar}
            activeOpacity={0.82}
            style={styles.heroActionPill}
          >
            <Ionicons name="calendar" size={14} color="#FFFFFF" />
            <Text style={styles.heroActionText}>Calendar</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={onOpenReport}
            activeOpacity={0.82}
            style={styles.heroActionPill}
          >
            <Ionicons name="document-text-outline" size={14} color="#FFFFFF" />
            <Text style={styles.heroActionText}>Report</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => onNavigate('budget')}
            activeOpacity={0.82}
            style={styles.heroActionPill}
          >
            <Ionicons name="wallet-outline" size={14} color="#FFFFFF" />
            <Text style={styles.heroActionText}>Budget</Text>
          </TouchableOpacity>
        </View>
      </View>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={onOpenActivities}
          style={[
            styles.funChip,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Ionicons name="game-controller-outline" size={16} color={accent} />
          <Text style={[styles.funChipText, { color: colors.text }]}>
            Games, Quiz & Ideas
          </Text>
          <Ionicons name="chevron-forward" size={14} color={colors.textSoft} />
        </TouchableOpacity>

      {/* 4-Tile KPI Summary Grid */}
      <View style={styles.kpiGrid}>
        <View style={styles.kpiRow}>
          <View
            style={[
              styles.kpiCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View
              style={[styles.kpiIcon, { backgroundColor: `${accent}18` }]}
            >
              <Ionicons name="sparkles-outline" size={17} color={accent} />
            </View>
            <Text style={[styles.kpiValue, { color: colors.text }]}>
              {overallStats.festivalsCount}
            </Text>
            <Text style={[styles.kpiLabel, { color: colors.textSoft }]}>
              Festival Plans
            </Text>
          </View>

          <View
            style={[
              styles.kpiCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View
              style={[
                styles.kpiIcon,
                { backgroundColor: colors.primarySoft },
              ]}
            >
              <Ionicons
                name="calendar-outline"
                size={17}
                color={colors.primary}
              />
            </View>
            <Text style={[styles.kpiValue, { color: colors.text }]}>
              {overallStats.eventsCount}
            </Text>
            <Text style={[styles.kpiLabel, { color: colors.textSoft }]}>
              Total Events
            </Text>
          </View>
        </View>

        <View style={styles.kpiRow}>
          <View
            style={[
              styles.kpiCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View
              style={[
                styles.kpiIcon,
                { backgroundColor: colors.warningSoft },
              ]}
            >
              <Ionicons
                name="hourglass-outline"
                size={17}
                color={colors.warning}
              />
            </View>
            <Text style={[styles.kpiValue, { color: colors.text }]}>
              {overallStats.pendingTasks}
            </Text>
            <Text style={[styles.kpiLabel, { color: colors.textSoft }]}>
              Pending Tasks
            </Text>
          </View>

          <View
            style={[
              styles.kpiCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View
              style={[
                styles.kpiIcon,
                { backgroundColor: colors.successSoft },
              ]}
            >
              <Ionicons
                name="pie-chart-outline"
                size={17}
                color={colors.success}
              />
            </View>
            <Text style={[styles.kpiValue, { color: colors.text }]}>
              {overallStats.budgetPct}%
            </Text>
            <Text style={[styles.kpiLabel, { color: colors.textSoft }]}>
              Budget Used
            </Text>
          </View>
        </View>
      </View>

      {/* Festival Plans Section */}
      <View style={styles.sectionHeader}>
        <View>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Festival Plans
          </Text>
          <Text style={[styles.sectionSub, { color: colors.textSoft }]}>
            Filter by Cultural, Traditional, Native & more
          </Text>
        </View>
        <TouchableOpacity onPress={onOpenFestivals}>
          <Text style={[styles.seeAll, { color: accent }]}>Manage</Text>
        </TouchableOpacity>
      </View>

      <SearchBar
        value={festSearch}
        onChangeText={setFestSearch}
        placeholder="Search plans by name or category..."
      />

      <FilterChips
        options={['All', ...FESTIVAL_CATEGORIES] as const}
        selected={categoryFilter}
        onSelect={setCategoryFilter}
      />

      <View style={styles.listGap}>
        {filteredPlans.length === 0 ? (
          <EmptyState
            icon="search-outline"
            title={
              festSearch.trim()
                ? `No plans match "${festSearch.trim()}"`
                : `No ${categoryFilter} festivals yet`
            }
            subtitle="Try searching by festival name or category (Cultural, Traditional, Native, Music, Tech, Sports, Food)."
            actionLabel={festSearch.trim() ? 'Clear Search' : 'New Festival'}
            onAction={() => {
              if (festSearch.trim()) {
                setFestSearch('');
                setCategoryFilter('All');
              } else {
                onOpenFestivals();
              }
            }}
          />
        ) : (
          filteredPlans.map((fest) => {
          const isActive = fest.id === activeFestival.id;
          const catMeta = FESTIVAL_CATEGORY_META[fest.category];
          const catBg =
            state.themeMode === 'dark' ? catMeta.bgDark : catMeta.bgLight;
          const countdown = formatCountdownLabel(fest.date);
          const fEvents = state.events.filter((e) => e.festivalId === fest.id);
          const fTasks = state.tasks.filter((t) => t.festivalId === fest.id);
          const fDone = fTasks.filter((t) => t.done).length;
          const fTaskRatio = fTasks.length > 0 ? fDone / fTasks.length : 0;
          const fSpent = state.expenses
            .filter((x) => x.festivalId === fest.id)
            .reduce((sum, x) => sum + x.amount, 0);
          const fBudgetRatio =
            fest.budgetLimit > 0 ? fSpent / fest.budgetLimit : 0;
          const overBudget = fSpent > fest.budgetLimit;

          return (
            <View
              key={fest.id}
              style={[
                styles.planCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: isActive ? fest.accentColor : colors.border,
                },
              ]}
            >
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => onOpenFestivalDetails(fest)}
                style={styles.planTop}
              >
                <Image
                  source={getFestivalCoverImage(fest.category)}
                  style={styles.planThumb}
                  resizeMode="cover"
                />
                <View style={styles.planInfo}>
                  <View style={styles.planTitleRow}>
                    <Text
                      style={[styles.planName, { color: colors.text }]}
                      numberOfLines={1}
                    >
                      {fest.name}
                    </Text>
                    <View style={[styles.catBadge, { backgroundColor: catBg }]}>
                      <Text style={[styles.catBadgeText, { color: catMeta.color }]}>
                        {fest.category}
                      </Text>
                    </View>
                    {isActive && (
                      <View
                        style={[
                          styles.activeTag,
                          { backgroundColor: `${fest.accentColor}1C` },
                        ]}
                      >
                        <Text
                          style={[
                            styles.activeTagText,
                            { color: fest.accentColor },
                          ]}
                        >
                          Active
                        </Text>
                      </View>
                    )}
                  </View>
                  <Text
                    style={[styles.planMeta, { color: colors.textSoft }]}
                    numberOfLines={1}
                  >
                    {formatShortDate(fest.date)} • {fest.campus}
                  </Text>
                </View>
                <View
                  style={[
                    styles.countdownPill,
                    { backgroundColor: colors.surfaceAlt },
                  ]}
                >
                  <Text
                    style={[
                      styles.countdownText,
                      { color: fest.accentColor },
                    ]}
                  >
                    {countdown.value} {countdown.caption}
                  </Text>
                </View>
              </TouchableOpacity>

              {/* Tasks Progress */}
              <View style={styles.progressBlock}>
                <View style={styles.progressRow}>
                  <Text
                    style={[styles.progressLabel, { color: colors.textMuted }]}
                  >
                    Tasks Progress ({fDone}/{fTasks.length})
                  </Text>
                  <Text
                    style={[styles.progressValue, { color: colors.success }]}
                  >
                    {Math.round(fTaskRatio * 100)}%
                  </Text>
                </View>
                <ProgressBar
                  progress={fTaskRatio}
                  trackColor={colors.surfaceAlt}
                  fillColor={colors.success}
                  height={7}
                />
              </View>

              {/* Budget Progress */}
              <View style={styles.progressBlock}>
                <View style={styles.progressRow}>
                  <Text
                    style={[styles.progressLabel, { color: colors.textMuted }]}
                  >
                    Budget ({formatCurrency(fSpent, fest.currency)} /{' '}
                    {formatCurrency(fest.budgetLimit, fest.currency)})
                  </Text>
                  <Text
                    style={[
                      styles.progressValue,
                      {
                        color: overBudget ? colors.danger : fest.accentColor,
                      },
                    ]}
                  >
                    {overBudget
                      ? 'Over'
                      : `${Math.round(fBudgetRatio * 100)}%`}
                  </Text>
                </View>
                <ProgressBar
                  progress={fBudgetRatio}
                  trackColor={colors.surfaceAlt}
                  fillColor={overBudget ? colors.danger : fest.accentColor}
                  height={7}
                />
              </View>

              {/* Action Footer */}
              <View style={styles.planFooter}>
                <Text style={[styles.planEvents, { color: colors.textSoft }]}>
                  {fEvents.length} {fEvents.length === 1 ? 'event' : 'events'} •{' '}
                  {fest.teamSize} members
                </Text>
                <View style={styles.planActions}>
                  <TouchableOpacity
                    onPress={() => toggleFestivalFavorite(fest.id)}
                    style={[
                      styles.planIconBtn,
                      {
                        backgroundColor: fest.favorite
                          ? colors.dangerSoft
                          : colors.surfaceAlt,
                        borderColor: fest.favorite
                          ? colors.dangerSoft
                          : colors.border,
                      },
                    ]}
                    accessibilityLabel={
                      fest.favorite
                        ? `Remove ${fest.name} from favorites`
                        : `Save ${fest.name} to favorites`
                    }
                  >
                    <Ionicons
                      name={fest.favorite ? 'heart' : 'heart-outline'}
                      size={14}
                      color={fest.favorite ? colors.danger : colors.textSoft}
                    />
                  </TouchableOpacity>
                  {state.festivals.length > 1 && (
                    <TouchableOpacity
                      onPress={() => onDeleteFestival(fest)}
                      style={[
                        styles.planIconBtn,
                        {
                          backgroundColor: colors.dangerSoft,
                          borderColor: colors.dangerSoft,
                        },
                      ]}
                      accessibilityLabel={`Delete ${fest.name}`}
                    >
                      <Ionicons
                        name="trash-outline"
                        size={14}
                        color={colors.danger}
                      />
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity
                    onPress={() => onEditFestival(fest)}
                    style={[
                      styles.planChipBtn,
                      {
                        backgroundColor: colors.surfaceAlt,
                        borderColor: colors.border,
                      },
                    ]}
                    accessibilityLabel={`Edit ${fest.name}`}
                  >
                    <Text
                      style={[styles.planChipText, { color: colors.text }]}
                    >
                      Edit
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => onOpenFestivalDetails(fest)}
                    style={[
                      styles.planChipBtn,
                      {
                        backgroundColor: colors.surfaceAlt,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[styles.planChipText, { color: colors.text }]}
                    >
                      Details
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => onOpenFestivalInfo(fest)}
                    style={[
                      styles.planChipBtn,
                      {
                        backgroundColor: colors.surfaceAlt,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[styles.planChipText, { color: colors.text }]}
                    >
                      Guide
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleOpenFestivalPlan(fest.id, 'schedule')}
                    style={[
                      styles.planChipBtn,
                      {
                        backgroundColor: colors.surfaceAlt,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[styles.planChipText, { color: colors.text }]}
                    >
                      Events
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleOpenFestivalPlan(fest.id, 'tasks')}
                    style={[
                      styles.planChipBtn,
                      {
                        backgroundColor: fest.accentColor,
                        borderColor: fest.accentColor,
                      },
                    ]}
                  >
                    <Text style={[styles.planChipText, { color: '#FFFFFF' }]}>
                      Tasks
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          );
        }))}
      </View>

      {/* Unified Upcoming Activities Feed */}
      <UpcomingActivitiesCard
        scope={scope}
        onEditEvent={onEditEvent}
        onEditTask={onEditTask}
        onEditMilestone={onEditMilestone}
        maxItems={10}
      />

      {/* Festival Milestones Timeline */}
      <View style={styles.sectionHeader}>
        <View>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Milestones
          </Text>
          <Text style={[styles.sectionSub, { color: colors.textSoft }]}>
            Key target dates — tap status to update
          </Text>
        </View>
        <TouchableOpacity onPress={onAddMilestone} activeOpacity={0.8}>
          <Text style={[styles.seeAll, { color: accent }]}>+ Add</Text>
        </TouchableOpacity>
      </View>

      {scopedMilestones.length === 0 ? (
        <EmptyState
          icon="flag-outline"
          title="No milestones yet"
          subtitle="Create checkpoints like Venue Approved, Promo Launch, or Soundcheck."
          actionLabel="Add Milestone"
          onAction={onAddMilestone}
        />
      ) : (
        <View style={styles.listGap}>
          {scopedMilestones.map((ms) => {
            const sMeta = MILESTONE_STATUS_META[ms.status];
            const sBg =
              state.themeMode === 'dark' ? sMeta.bgDark : sMeta.bgLight;
            const festInfo = festivalMap.get(ms.festivalId);
            return (
              <TouchableOpacity
                key={ms.id}
                activeOpacity={0.86}
                onPress={() => onEditMilestone(ms)}
                style={[
                  styles.milestoneCard,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ]}
              >
                <View style={[styles.msDotWrap, { backgroundColor: sBg }]}>
                  <Ionicons
                    name={
                      sMeta.icon as React.ComponentProps<
                        typeof Ionicons
                      >['name']
                    }
                    size={18}
                    color={sMeta.color}
                  />
                </View>

                <View style={styles.msBody}>
                  <Text
                    style={[styles.msTitle, { color: colors.text }]}
                    numberOfLines={1}
                  >
                    {ms.title}
                  </Text>
                  {ms.description ? (
                    <Text
                      style={[styles.msDesc, { color: colors.textMuted }]}
                      numberOfLines={1}
                    >
                      {ms.description}
                    </Text>
                  ) : null}
                  <View style={styles.taskMetaRow}>
                    <Ionicons
                      name="calendar-outline"
                      size={11}
                      color={colors.textSoft}
                    />
                    <Text
                      style={[styles.taskMetaText, { color: colors.textSoft }]}
                    >
                      {formatShortDate(ms.targetDate)}
                    </Text>
                    {festInfo && scope === 'all' && (
                      <>
                        <Text style={{ color: colors.border }}>•</Text>
                        <Text
                          style={[
                            styles.taskMetaText,
                            { color: festInfo.color },
                          ]}
                          numberOfLines={1}
                        >
                          {festInfo.name}
                        </Text>
                      </>
                    )}
                  </View>
                </View>

                <TouchableOpacity
                  onPress={() => cycleMilestoneStatus(ms.id)}
                  activeOpacity={0.8}
                  style={[styles.msStatusPill, { backgroundColor: sBg }]}
                  accessibilityLabel={`Milestone status ${ms.status}. Tap to change.`}
                >
                  <Text
                    style={{
                      fontSize: 10,
                      fontWeight: '800',
                      color: sMeta.color,
                    }}
                  >
                    {ms.status}
                  </Text>
                </TouchableOpacity>
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      {/* Task Progress Breakdown */}
      <View style={styles.sectionHeader}>
        <View>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Tasks Progress
          </Text>
          <Text style={[styles.sectionSub, { color: colors.textSoft }]}>
            Deadlines ordered earliest first
          </Text>
        </View>
      </View>

      {/* Scope Switcher */}
      <View
        style={[
          styles.segmented,
          { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
        ]}
      >
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => setScope('all')}
          style={[
            styles.segTab,
            scope === 'all' && { backgroundColor: colors.surface },
          ]}
        >
          <Text
            style={[
              styles.segText,
              {
                color: scope === 'all' ? colors.text : colors.textSoft,
                fontWeight: scope === 'all' ? '800' : '600',
              },
            ]}
          >
            All Festivals ({state.tasks.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => setScope('active')}
          style={[
            styles.segTab,
            scope === 'active' && { backgroundColor: colors.surface },
          ]}
        >
          <Text
            style={[
              styles.segText,
              {
                color: scope === 'active' ? colors.text : colors.textSoft,
                fontWeight: scope === 'active' ? '800' : '600',
              },
            ]}
            numberOfLines={1}
          >
            {activeFestival.name}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Priority Breakdown Card */}
      {scopedTasks.length > 0 && (
        <View
          style={[
            styles.breakdownCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.breakdownTitle, { color: colors.text }]}>
            Priority Breakdown
          </Text>
          <View style={styles.stackedBar}>
            {priorityStats.map((item) =>
              item.count > 0 ? (
                <View
                  key={item.priority}
                  style={{
                    width: `${Math.max(item.sharePct, 4)}%`,
                    height: 10,
                    backgroundColor: PRIORITY_META[item.priority].color,
                  }}
                />
              ) : null
            )}
          </View>
          <View style={styles.priorityRow}>
            {priorityStats.map((item) => (
              <View key={item.priority} style={styles.priorityStat}>
                <View style={styles.priorityHead}>
                  <View
                    style={[
                      styles.priorityDot,
                      { backgroundColor: PRIORITY_META[item.priority].color },
                    ]}
                  />
                  <Text
                    style={[styles.priorityName, { color: colors.textMuted }]}
                  >
                    {item.priority}
                  </Text>
                </View>
                <Text style={[styles.priorityNums, { color: colors.text }]}>
                  {item.done}/{item.count} done
                </Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Status Chips */}
      <FilterChips
        options={['All', 'Pending', 'Done'] as const}
        selected={taskFilter}
        onSelect={setTaskFilter}
      />

      {/* Interactive Task List */}
      {visibleTasks.length === 0 ? (
        <EmptyState
          icon="checkbox-outline"
          title="No tasks to show"
          subtitle="Add a task or switch your filter to track festival progress."
          actionLabel="Add Task"
          onAction={onAddTask}
        />
      ) : (
        <View style={styles.listGap}>
          {visibleTasks.map((task) => {
            const pMeta = PRIORITY_META[task.priority];
            const festInfo = festivalMap.get(task.festivalId);
            const tStatus = getTaskStatusMeta(task);
            const tStatusColor =
              tStatus.tone === 'success'
                ? colors.success
                : tStatus.tone === 'danger'
                ? colors.danger
                : colors.warning;
            const tStatusBg =
              tStatus.tone === 'success'
                ? colors.successSoft
                : tStatus.tone === 'danger'
                ? colors.dangerSoft
                : colors.warningSoft;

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
                    <Ionicons name="checkmark" size={14} color="#FFFFFF" />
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
                    numberOfLines={1}
                  >
                    {task.title}
                  </Text>
                  {task.description ? (
                    <Text
                      style={[
                        styles.taskDescription,
                        { color: colors.textMuted },
                      ]}
                      numberOfLines={1}
                    >
                      {task.description}
                    </Text>
                  ) : null}
                  <View style={styles.taskMetaRow}>
                    {festInfo && scope === 'all' && (
                      <>
                        <View
                          style={[
                            styles.festMiniDot,
                            { backgroundColor: festInfo.color },
                          ]}
                        />
                        <Text
                          style={[
                            styles.taskMetaText,
                            { color: colors.textMuted },
                          ]}
                          numberOfLines={1}
                        >
                          {festInfo.name}
                        </Text>
                        <Text style={{ color: colors.border }}>•</Text>
                      </>
                    )}
                    <Text
                      style={[styles.taskMetaText, { color: colors.textSoft }]}
                      numberOfLines={1}
                    >
                      {task.assignee} •{' '}
                      {
                        getDeadlineBadge(task.dueDate, task.dueLabel, task.done)
                          .text
                      }
                    </Text>
                  </View>
                </View>

                <View style={[styles.priorityPill, { backgroundColor: tStatusBg }]}>
                  <Text
                    style={{
                      fontSize: 10,
                      fontWeight: '800',
                      color: tStatusColor,
                    }}
                  >
                    {tStatus.label}
                  </Text>
                </View>
                <Ionicons
                  name="create-outline"
                  size={15}
                  color={colors.textSoft}
                />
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
    paddingTop: 4,
    paddingBottom: 30,
    gap: 13,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 12,
    marginTop: 1,
  },
  newBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 999,
  },
  newBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  heroCard: {
    borderRadius: 24,
    padding: 18,
    overflow: 'hidden',
    position: 'relative',
    gap: 8,
  },
  heroOrb: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    top: -55,
    right: -40,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroLabelWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  heroEyebrow: {
    color: 'rgba(255,255,255,0.78)',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  heroPctBadge: {
    backgroundColor: 'rgba(52,211,153,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  heroPctText: {
    color: '#6EE7B7',
    fontSize: 13,
    fontWeight: '900',
  },
  heroCount: {
    color: '#FFFFFF',
    fontSize: 21,
    fontWeight: '800',
    marginTop: 2,
  },
  heroSub: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
  },
  heroBar: {
    marginTop: 4,
  },
  heroQuickRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 6,
  },
  heroActionPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    paddingVertical: 8,
    borderRadius: 12,
  },
  heroActionText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  funChip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 11,
    paddingHorizontal: 14,
  },
  funChipText: {
    fontSize: 13,
    fontWeight: '700',
    flex: 1,
  },
  kpiGrid: {
    gap: 10,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: 10,
  },
  kpiCard: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 18,
    padding: 14,
    gap: 4,
  },
  kpiIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  kpiValue: {
    fontSize: 22,
    fontWeight: '900',
  },
  kpiLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
  },
  sectionSub: {
    fontSize: 12,
    marginTop: 1,
  },
  seeAll: {
    fontSize: 13,
    fontWeight: '700',
  },
  listGap: {
    gap: 10,
  },
  planCard: {
    borderWidth: 1.5,
    borderRadius: 20,
    padding: 15,
    gap: 11,
  },
  planTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  planThumb: {
    width: 44,
    height: 44,
    borderRadius: 12,
  },
  planBadge: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  planInfo: {
    flex: 1,
    gap: 2,
  },
  planTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  planName: {
    fontSize: 15,
    fontWeight: '800',
    flexShrink: 1,
  },
  activeTag: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
  },
  activeTagText: {
    fontSize: 10,
    fontWeight: '800',
  },
  catBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
  },
  catBadgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  planMeta: {
    fontSize: 11,
  },
  countdownPill: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
  },
  countdownText: {
    fontSize: 10,
    fontWeight: '800',
  },
  progressBlock: {
    gap: 5,
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  progressValue: {
    fontSize: 12,
    fontWeight: '800',
  },
  planFooter: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    paddingTop: 2,
  },
  planEvents: {
    fontSize: 11,
    fontWeight: '600',
  },
  planActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  planChipBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  planIconBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  planChipText: {
    fontSize: 11,
    fontWeight: '700',
  },
  segmented: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 14,
    padding: 4,
    gap: 4,
  },
  segTab: {
    flex: 1,
    paddingVertical: 9,
    paddingHorizontal: 8,
    borderRadius: 10,
    alignItems: 'center',
  },
  segText: {
    fontSize: 12,
  },
  breakdownCard: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 15,
    gap: 10,
  },
  breakdownTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  stackedBar: {
    flexDirection: 'row',
    borderRadius: 6,
    overflow: 'hidden',
    height: 10,
  },
  priorityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  priorityStat: {
    gap: 2,
  },
  priorityHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  priorityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  priorityName: {
    fontSize: 11,
    fontWeight: '600',
  },
  priorityNums: {
    fontSize: 13,
    fontWeight: '800',
  },
  taskCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 16,
    padding: 13,
    gap: 11,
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
    gap: 3,
  },
  taskTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  taskDescription: {
    fontSize: 11,
    lineHeight: 15,
  },
  taskMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  festMiniDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  taskMetaText: {
    fontSize: 11,
    fontWeight: '600',
    flexShrink: 1,
  },
  priorityPill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  milestoneCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 16,
    padding: 13,
    gap: 11,
  },
  msDotWrap: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  msBody: {
    flex: 1,
    gap: 2,
  },
  msTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  msDesc: {
    fontSize: 11,
  },
  msStatusPill: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
  },
});
