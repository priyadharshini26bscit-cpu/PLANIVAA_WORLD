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
import { PlanivaLogo } from '../components/PlanivaLogo';
import { ProgressBar } from '../components/ProgressBar';
import { SearchBar } from '../components/SearchBar';
import { UpcomingActivitiesCard } from '../components/UpcomingActivitiesCard';
import { getFestivalCoverImage } from '../festivalImages';
import { getFestivalGuide } from '../festivalInfoData';
import { buildSmartAlerts } from '../notifications';
import { usePlaniva } from '../store';
import {
  EVENT_CATEGORY_META,
  FESTIVAL_CATEGORY_META,
  PRIORITY_META,
} from '../theme';
import {
  FESTIVAL_CATEGORIES,
  Festival,
  FestEvent,
  FestTask,
  FestivalCategory,
  TabKey,
} from '../types';
import {
  compareTasksByDate,
  formatCountdownLabel,
  formatCurrency,
  formatShortDate,
  getDeadlineBadge,
} from '../utils';

interface HomeScreenProps {
  onNavigate: (tab: TabKey) => void;
  onQuickAddEvent: () => void;
  onQuickAddTask: () => void;
  onQuickAddExpense: () => void;
  onEditEvent: (event: FestEvent) => void;
  onEditTask: (task: FestTask) => void;
  onOpenFestivals: () => void;
  onCreateFestival: () => void;
  onEditActiveFestival: () => void;
  onOpenFestivalInfo: (festival?: Festival) => void;
  onOpenFestivalDetails: (festival: Festival) => void;
  onOpenActivities: () => void;
  onOpenFavorites: () => void;
  onOpenNotifications: () => void;
  onNotify: (message: string) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onNavigate,
  onQuickAddEvent,
  onQuickAddTask,
  onQuickAddExpense,
  onEditEvent,
  onEditTask,
  onOpenFestivals,
  onCreateFestival,
  onEditActiveFestival,
  onOpenFestivalInfo,
  onOpenFestivalDetails,
  onOpenActivities,
  onOpenFavorites,
  onOpenNotifications,
  onNotify,
}) => {
  const {
    state,
    colors,
    activeFestival,
    favoriteFestivals,
    festivalEvents,
    festivalTasks,
    totalSpent,
    completedTasksCount,
    setActiveFestival,
    toggleFestivalFavorite,
    toggleTaskDone,
    toggleEventSaved,
  } = usePlaniva();
  const { user } = useAuth();

  const firstName = state.settings.showNameInGreetings
    ? user?.name.trim().split(/\s+/)[0] ?? ''
    : '';

  const [eventFilter, setEventFilter] = useState<string>('All');
  const [festQuery, setFestQuery] = useState('');
  const [festCategoryFilter, setFestCategoryFilter] = useState<
    'All' | FestivalCategory
  >('All');

  const accent = activeFestival.accentColor || colors.primary;
  const heroBg = state.themeMode === 'dark' ? '#251F4E' : '#1E1B4B';
  const taskProgress =
    festivalTasks.length > 0 ? completedTasksCount / festivalTasks.length : 0;
  const budgetProgress =
    activeFestival.budgetLimit > 0 ? totalSpent / activeFestival.budgetLimit : 0;
  const remainingBudget = activeFestival.budgetLimit - totalSpent;
  const overBudget = remainingBudget < 0;

  const totalUpcomingAcrossAll = state.events.length;

  const filteredFestivals = useMemo(() => {
    const q = festQuery.trim().toLowerCase();
    return state.festivals.filter((f) => {
      if (festCategoryFilter !== 'All' && f.category !== festCategoryFilter) {
        return false;
      }
      if (q) {
        const hay = `${f.name} ${f.category} ${f.campus} ${f.tagline}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [state.festivals, festCategoryFilter, festQuery]);

  const activeGuide = useMemo(
    () => getFestivalGuide(activeFestival),
    [activeFestival]
  );
  const urgentAlerts = useMemo(
    () => buildSmartAlerts(state).filter((a) => !a.read),
    [state]
  );
  const activeCatMeta = FESTIVAL_CATEGORY_META[activeFestival.category];
  const activeCatBg =
    state.themeMode === 'dark' ? activeCatMeta.bgDark : activeCatMeta.bgLight;

  const dayFilterOptions = useMemo(() => {
    const days = Array.from(new Set(festivalEvents.map((e) => e.day))).sort();
    return ['All', 'Starred', ...days];
  }, [festivalEvents]);

  const effectiveFilter = dayFilterOptions.includes(eventFilter)
    ? eventFilter
    : 'All';

  const upcomingEvents = useMemo(() => {
    return festivalEvents
      .filter((ev) => {
        if (effectiveFilter === 'Starred') return ev.saved;
        if (effectiveFilter !== 'All') return ev.day === effectiveFilter;
        return true;
      })
      .slice(0, 5);
  }, [festivalEvents, effectiveFilter]);

  const previewTasks = useMemo(
    () =>
      festivalTasks
        .filter((t) => !t.done)
        .sort(compareTasksByDate)
        .slice(0, 3),
    [festivalTasks]
  );

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.content}
    >
      {/* PLANIVA Branded Hero Banner */}
      <View style={[styles.heroCard, { backgroundColor: heroBg }]}>
        <View style={[styles.glowOrbOne, { backgroundColor: `${accent}45` }]} />
        <View style={styles.glowOrbTwo} />
        <View style={styles.sparkleCorner}>
          <Ionicons name="sparkles" size={18} color="rgba(253,224,71,0.55)" />
        </View>

        <View style={styles.heroTop}>
          <PlanivaLogo
            accentColor={accent}
            textColor="#FFFFFF"
            subtitleColor="rgba(255,255,255,0.78)"
            size="lg"
            showSubtitle
            subtitleText="Your campus festival planner"
            inverted
          />
          <TouchableOpacity
            onPress={onOpenFestivals}
            activeOpacity={0.82}
            style={styles.manageBtn}
            accessibilityLabel="Manage festivals"
          >
            <Ionicons name="options-outline" size={17} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        <Text style={styles.heroTagline}>
          {firstName ? `Hi, ${firstName}! ` : ''}Plan schedules, rally your
          student team, and keep every fest on budget.
        </Text>

        <View style={styles.heroPillRow}>
          <View style={styles.heroStatPill}>
            <Ionicons name="flame" size={13} color="#FDE047" />
            <Text style={styles.heroStatText}>
              {state.festivals.length}{' '}
              {state.festivals.length === 1 ? 'Festival' : 'Festivals'}
            </Text>
          </View>
          <View style={styles.heroStatPill}>
            <Ionicons name="calendar" size={13} color="#93C5FD" />
            <Text style={styles.heroStatText}>
              {totalUpcomingAcrossAll} Upcoming{' '}
              {totalUpcomingAcrossAll === 1 ? 'Event' : 'Events'}
            </Text>
          </View>
        </View>
      </View>

      {/* Upcoming Task & Deadline Reminder Banner */}
      {urgentAlerts.length > 0 && (
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={onOpenNotifications}
          style={[
            styles.reminderBanner,
            {
              backgroundColor: colors.warningSoft,
              borderColor: colors.warning,
            },
          ]}
        >
          <View
            style={[
              styles.reminderIcon,
              { backgroundColor: colors.warning },
            ]}
          >
            <Ionicons name="notifications" size={16} color="#FFFFFF" />
          </View>
          <View style={styles.reminderBody}>
            <Text style={[styles.reminderTitle, { color: colors.text }]}>
              {urgentAlerts.length}{' '}
              {urgentAlerts.length === 1
                ? 'upcoming reminder'
                : 'upcoming reminders'}
            </Text>
            <Text
              style={[styles.reminderSub, { color: colors.textMuted }]}
              numberOfLines={1}
            >
              Next: {urgentAlerts[0].title}
            </Text>
          </View>
          <Ionicons
            name="chevron-forward"
            size={18}
            color={colors.warning}
          />
        </TouchableOpacity>
      )}

      {/* Festival Search Bar */}
      <View style={styles.searchSection}>
        <SearchBar
          value={festQuery}
          onChangeText={setFestQuery}
          placeholder="Search festivals by name or category..."
        />
        {(festQuery.trim().length > 0 || festCategoryFilter !== 'All') && (
          <View style={styles.searchMetaRow}>
            <Text style={[styles.searchMetaText, { color: colors.textMuted }]}>
              {filteredFestivals.length}{' '}
              {filteredFestivals.length === 1 ? 'festival' : 'festivals'} found
              {festCategoryFilter !== 'All' ? ` in ${festCategoryFilter}` : ''}
            </Text>
            <TouchableOpacity
              onPress={() => {
                setFestQuery('');
                setFestCategoryFilter('All');
              }}
            >
              <Text style={[styles.clearLink, { color: accent }]}>Reset</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Festival Categories Explorer */}
      <View style={styles.sectionHeader}>
        <View>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Festival Categories
          </Text>
          <Text style={[styles.sectionSub, { color: colors.textSoft }]}>
            Cultural, Traditional, Native & more campus fests
          </Text>
        </View>
        {festCategoryFilter !== 'All' && (
          <TouchableOpacity onPress={() => setFestCategoryFilter('All')}>
            <Text style={[styles.seeAll, { color: accent }]}>Show all</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.catCarousel}
      >
        {FESTIVAL_CATEGORIES.map((cat) => {
          const meta = FESTIVAL_CATEGORY_META[cat];
          const isSelected = festCategoryFilter === cat;
          const count = state.festivals.filter((f) => f.category === cat).length;
          const bg = state.themeMode === 'dark' ? meta.bgDark : meta.bgLight;
          return (
            <TouchableOpacity
              key={cat}
              activeOpacity={0.84}
              onPress={() =>
                setFestCategoryFilter(isSelected ? 'All' : cat)
              }
              style={[
                styles.catCard,
                {
                  backgroundColor: isSelected ? meta.color : colors.surface,
                  borderColor: isSelected ? meta.color : colors.border,
                },
              ]}
            >
              <View
                style={[
                  styles.catIconWrap,
                  {
                    backgroundColor: isSelected
                      ? 'rgba(255,255,255,0.22)'
                      : bg,
                  },
                ]}
              >
                <Ionicons
                  name={
                    meta.icon as React.ComponentProps<typeof Ionicons>['name']
                  }
                  size={17}
                  color={isSelected ? '#FFFFFF' : meta.color}
                />
              </View>
              <Text
                style={[
                  styles.catCardTitle,
                  { color: isSelected ? '#FFFFFF' : colors.text },
                ]}
              >
                {cat}
              </Text>
              <Text
                style={[
                  styles.catCardCount,
                  {
                    color: isSelected
                      ? 'rgba(255,255,255,0.88)'
                      : colors.textSoft,
                  },
                ]}
              >
                {count} {count === 1 ? 'fest' : 'fests'}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Festivals Horizontal Showcase */}
      <View style={styles.sectionHeader}>
        <View>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            {festCategoryFilter === 'All'
              ? 'Festivals'
              : `${festCategoryFilter} Festivals`}
          </Text>
          <Text style={[styles.sectionSub, { color: colors.textSoft }]}>
            Tap a card to switch your active fest
          </Text>
        </View>
        <TouchableOpacity onPress={onOpenFestivals} activeOpacity={0.8}>
          <Text style={[styles.seeAll, { color: accent }]}>Manage</Text>
        </TouchableOpacity>
      </View>

      {filteredFestivals.length === 0 ? (
        <View
          style={[
            styles.noFestBox,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Ionicons name="search-outline" size={26} color={colors.textSoft} />
          <Text style={[styles.noFestTitle, { color: colors.text }]}>
            No matching festivals
          </Text>
          <Text style={[styles.noFestSub, { color: colors.textMuted }]}>
            Try searching a different name or tap a quick category below:
          </Text>
          <View style={styles.quickSugRow}>
            {(['Cultural', 'Traditional', 'Native'] as FestivalCategory[]).map(
              (sug) => (
                <TouchableOpacity
                  key={sug}
                  onPress={() => {
                    setFestQuery('');
                    setFestCategoryFilter(sug);
                  }}
                  style={[
                    styles.quickSugPill,
                    {
                      backgroundColor:
                        state.themeMode === 'dark'
                          ? FESTIVAL_CATEGORY_META[sug].bgDark
                          : FESTIVAL_CATEGORY_META[sug].bgLight,
                    },
                  ]}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: '700',
                      color: FESTIVAL_CATEGORY_META[sug].color,
                    }}
                  >
                    {sug}
                  </Text>
                </TouchableOpacity>
              )
            )}
          </View>
        </View>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.festCarousel}
        >
        {filteredFestivals.map((fest) => {
          const isActive = fest.id === activeFestival.id;
          const festCountdown = formatCountdownLabel(fest.date);
          const festCatMeta = FESTIVAL_CATEGORY_META[fest.category];
          const evCount = state.events.filter(
            (e) => e.festivalId === fest.id
          ).length;
          const tList = state.tasks.filter((t) => t.festivalId === fest.id);
          const tDone = tList.filter((t) => t.done).length;
          const tPct =
            tList.length > 0 ? Math.round((tDone / tList.length) * 100) : 0;

          return (
            <TouchableOpacity
              key={fest.id}
              activeOpacity={0.88}
              onPress={() => {
                setActiveFestival(fest.id);
                onOpenFestivalDetails(fest);
              }}
              style={[
                styles.festCard,
                {
                  backgroundColor: fest.accentColor,
                  borderColor: isActive ? '#FFFFFF' : 'transparent',
                  opacity: isActive ? 1 : 0.94,
                },
              ]}
            >
              <Image
                source={getFestivalCoverImage(fest.category)}
                style={styles.festCoverBg}
                resizeMode="cover"
              />
              <View
                style={[
                  styles.festCoverOverlay,
                  { backgroundColor: `${fest.accentColor}B8` },
                ]}
              />

              <View style={styles.festTopRow}>
                <View style={styles.countdownBadge}>
                  <Text style={styles.countdownBadgeNum}>
                    {festCountdown.value}
                  </Text>
                  <Text style={styles.countdownBadgeCap}>
                    {festCountdown.caption}
                  </Text>
                </View>
                <View style={styles.festTopRight}>
                  <TouchableOpacity
                    onPress={() => {
                      toggleFestivalFavorite(fest.id);
                      onNotify(
                        fest.favorite
                          ? `Removed "${fest.name}" from favorites`
                          : `Saved "${fest.name}" to favorites`
                      );
                    }}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    style={styles.festHeartBtn}
                    accessibilityLabel={
                      fest.favorite
                        ? `Remove ${fest.name} from favorites`
                        : `Save ${fest.name} to favorites`
                    }
                  >
                    <Ionicons
                      name={fest.favorite ? 'heart' : 'heart-outline'}
                      size={15}
                      color={fest.favorite ? '#FFCDD2' : '#FFFFFF'}
                    />
                  </TouchableOpacity>
                  {isActive ? (
                    <View style={styles.activeBadge}>
                      <Ionicons
                        name="checkmark-circle"
                        size={13}
                        color={fest.accentColor}
                      />
                      <Text
                        style={[
                          styles.activeBadgeText,
                          { color: fest.accentColor },
                        ]}
                      >
                        Active
                      </Text>
                    </View>
                  ) : (
                    <View style={styles.switchHintBadge}>
                      <Text style={styles.switchHintText}>Switch</Text>
                    </View>
                  )}
                </View>
              </View>

              <View style={styles.festMainInfo}>
                <View style={styles.festCatPill}>
                  <Ionicons
                    name={
                      festCatMeta.icon as React.ComponentProps<
                        typeof Ionicons
                      >['name']
                    }
                    size={11}
                    color="#FFFFFF"
                  />
                  <Text style={styles.festCatPillText}>{fest.category}</Text>
                </View>
                <Text style={styles.festName} numberOfLines={1}>
                  {fest.name}
                </Text>
                <Text style={styles.festTagline} numberOfLines={1}>
                  {fest.tagline}
                </Text>
                <View style={styles.festMetaLine}>
                  <Ionicons
                    name="calendar-outline"
                    size={12}
                    color="rgba(255,255,255,0.9)"
                  />
                  <Text style={styles.festMetaText} numberOfLines={1}>
                    {formatShortDate(fest.date)}
                  </Text>
                </View>
                <View style={styles.festMetaLine}>
                  <Ionicons
                    name="location-outline"
                    size={12}
                    color="rgba(255,255,255,0.9)"
                  />
                  <Text style={styles.festMetaText} numberOfLines={1}>
                    {fest.campus}
                  </Text>
                </View>
              </View>

              <View style={styles.festFooterRow}>
                <View style={styles.festMiniStat}>
                  <Text style={styles.festMiniText}>{evCount} events</Text>
                </View>
                <View style={styles.festMiniStat}>
                  <Text style={styles.festMiniText}>{tPct}% ready</Text>
                </View>
                <View style={styles.festMiniStat}>
                  <Text style={styles.festMiniText}>
                    {formatCurrency(fest.budgetLimit, fest.currency)}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          );
        })}

        {/* Add New Festival Card */}
        <TouchableOpacity
          activeOpacity={0.82}
          onPress={onCreateFestival}
          style={[
            styles.addFestCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}
        >
          <View
            style={[
              styles.addFestCircle,
              { backgroundColor: `${accent}18` },
            ]}
          >
            <Ionicons name="add" size={26} color={accent} />
          </View>
          <Text style={[styles.addFestTitle, { color: colors.text }]}>
            New Festival
          </Text>
          <Text style={[styles.addFestSub, { color: colors.textSoft }]}>
            Start another campus fest
          </Text>
        </TouchableOpacity>
      </ScrollView>
      )}

      {/* Separate Saved Favorites Section */}
      <View style={styles.sectionHeader}>
        <View>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Saved Favorites
          </Text>
          <Text style={[styles.sectionSub, { color: colors.textSoft }]}>
            {favoriteFestivals.length}{' '}
            {favoriteFestivals.length === 1 ? 'festival' : 'festivals'} saved
          </Text>
        </View>
        <TouchableOpacity onPress={onOpenFavorites} activeOpacity={0.8}>
          <Text style={[styles.seeAll, { color: accent }]}>View all</Text>
        </TouchableOpacity>
      </View>

      {favoriteFestivals.length === 0 ? (
        <View
          style={[
            styles.emptyInline,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Ionicons name="heart-outline" size={18} color={colors.textSoft} />
          <Text style={[styles.emptyInlineText, { color: colors.textMuted }]}>
            Tap the heart on any festival card to save it here.
          </Text>
        </View>
      ) : (
        <View style={styles.listGap}>
          {favoriteFestivals.map((fest) => {
            const cMeta = FESTIVAL_CATEGORY_META[fest.category];
            const cBg =
              state.themeMode === 'dark' ? cMeta.bgDark : cMeta.bgLight;
            return (
              <TouchableOpacity
                key={`fav_${fest.id}`}
                activeOpacity={0.85}
                onPress={() => {
                  setActiveFestival(fest.id);
                  onOpenFestivalDetails(fest);
                }}
                style={[
                  styles.favRowCard,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Image
                  source={getFestivalCoverImage(fest.category)}
                  style={styles.favThumb}
                  resizeMode="cover"
                />
                <View style={styles.favBody}>
                  <View style={styles.favMetaTop}>
                    <View style={[styles.favCatPill, { backgroundColor: cBg }]}>
                      <Text style={[styles.favCatText, { color: cMeta.color }]}>
                        {fest.category}
                      </Text>
                    </View>
                    <Text
                      style={[styles.favDate, { color: colors.textSoft }]}
                      numberOfLines={1}
                    >
                      {formatShortDate(fest.date)}
                    </Text>
                  </View>
                  <Text
                    style={[styles.favTitle, { color: colors.text }]}
                    numberOfLines={1}
                  >
                    {fest.name}
                  </Text>
                  <Text
                    style={[styles.favCampus, { color: colors.textMuted }]}
                    numberOfLines={1}
                  >
                    {fest.campus}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => {
                    toggleFestivalFavorite(fest.id);
                    onNotify(`Removed "${fest.name}" from favorites`);
                  }}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  style={[
                    styles.favHeartBtn,
                    { backgroundColor: colors.dangerSoft },
                  ]}
                >
                  <Ionicons name="heart" size={17} color={colors.danger} />
                </TouchableOpacity>
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      {/* Active Festival Quick Actions */}
      <View style={styles.quickRow}>
        <TouchableOpacity
          activeOpacity={0.82}
          onPress={onQuickAddEvent}
          style={[
            styles.quickBtn,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={[styles.quickIcon, { backgroundColor: `${accent}1A` }]}>
            <Ionicons name="calendar-outline" size={17} color={accent} />
          </View>
          <Text style={[styles.quickLabel, { color: colors.text }]}>
            + Event
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.82}
          onPress={onQuickAddTask}
          style={[
            styles.quickBtn,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View
            style={[styles.quickIcon, { backgroundColor: colors.successSoft }]}
          >
            <Ionicons
              name="checkmark-done-outline"
              size={17}
              color={colors.success}
            />
          </View>
          <Text style={[styles.quickLabel, { color: colors.text }]}>
            + Task
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.82}
          onPress={onQuickAddExpense}
          style={[
            styles.quickBtn,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View
            style={[styles.quickIcon, { backgroundColor: colors.warningSoft }]}
          >
            <Ionicons name="wallet-outline" size={17} color={colors.warning} />
          </View>
          <Text style={[styles.quickLabel, { color: colors.text }]}>
            + Expense
          </Text>
        </TouchableOpacity>
      </View>

      {/* Active Festival Snapshot Card */}
      <View
        style={[
          styles.snapshotCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.snapshotTop}>
          <View style={styles.snapshotTitleWrap}>
            <View
              style={[styles.snapshotDot, { backgroundColor: accent }]}
            />
            <Text
              style={[styles.snapshotTitle, { color: colors.text }]}
              numberOfLines={1}
            >
              {activeFestival.name} Snapshot
            </Text>
          </View>
          <View style={styles.snapshotActions}>
            <TouchableOpacity
              onPress={onEditActiveFestival}
              style={[
                styles.editPlanPill,
                {
                  backgroundColor: colors.surfaceAlt,
                  borderColor: colors.border,
                },
              ]}
              accessibilityLabel={`Edit ${activeFestival.name}`}
            >
              <Ionicons
                name="create-outline"
                size={13}
                color={colors.text}
              />
              <Text style={[styles.editPlanText, { color: colors.text }]}>
                Edit Plan
              </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => onNavigate('budget')}>
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: '700',
                  color: overBudget ? colors.danger : colors.success,
                }}
              >
                {overBudget
                  ? `${formatCurrency(Math.abs(remainingBudget), activeFestival.currency)} over`
                  : `${formatCurrency(remainingBudget, activeFestival.currency)} left`}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.metricsRow}>
          <TouchableOpacity
            style={styles.metricCol}
            onPress={() => onNavigate('schedule')}
          >
            <Text style={[styles.metricNum, { color: colors.text }]}>
              {festivalEvents.length}
            </Text>
            <Text style={[styles.metricLbl, { color: colors.textSoft }]}>
              Events
            </Text>
          </TouchableOpacity>
          <View
            style={[styles.metricDivider, { backgroundColor: colors.border }]}
          />
          <TouchableOpacity
            style={styles.metricCol}
            onPress={() => onNavigate('tasks')}
          >
            <Text style={[styles.metricNum, { color: colors.text }]}>
              {completedTasksCount}/{festivalTasks.length}
            </Text>
            <Text style={[styles.metricLbl, { color: colors.textSoft }]}>
              Tasks Done
            </Text>
          </TouchableOpacity>
          <View
            style={[styles.metricDivider, { backgroundColor: colors.border }]}
          />
          <TouchableOpacity
            style={styles.metricCol}
            onPress={() => onNavigate('budget')}
          >
            <Text style={[styles.metricNum, { color: colors.text }]}>
              {formatCurrency(totalSpent, activeFestival.currency)}
            </Text>
            <Text style={[styles.metricLbl, { color: colors.textSoft }]}>
              Spent
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.barRow}>
          <View style={styles.barCol}>
            <Text style={[styles.barLabel, { color: colors.textSoft }]}>
              Readiness {Math.round(taskProgress * 100)}%
            </Text>
            <ProgressBar
              progress={taskProgress}
              trackColor={colors.surfaceAlt}
              fillColor={colors.success}
              height={6}
            />
          </View>
          <View style={styles.barCol}>
            <Text style={[styles.barLabel, { color: colors.textSoft }]}>
              Budget {Math.round(budgetProgress * 100)}%
            </Text>
            <ProgressBar
              progress={budgetProgress}
              trackColor={colors.surfaceAlt}
              fillColor={overBudget ? colors.danger : accent}
              height={6}
            />
          </View>
        </View>
      </View>

      {/* Traditional Games, Quiz & Celebration Ideas Banner */}
      <TouchableOpacity
        activeOpacity={0.88}
        onPress={onOpenActivities}
        style={[
          styles.funBanner,
          { backgroundColor: '#7C3AED' },
        ]}
      >
        <View style={styles.funBubble} />
        <View style={styles.funIconBox}>
          <Ionicons name="game-controller" size={24} color="#FFFFFF" />
        </View>
        <View style={styles.funBody}>
          <Text style={styles.funTitle}>Games, Quiz & Celebration Ideas</Text>
          <Text style={styles.funSub} numberOfLines={2}>
            Try traditional games, play the 8-question festival quiz & turn
            creative ideas into tasks
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color="#FFFFFF" />
      </TouchableOpacity>

      {/* Festival History, Importance & Traditions Card */}
      <View style={styles.sectionHeader}>
        <View>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            About {activeFestival.name}
          </Text>
          <Text style={[styles.sectionSub, { color: colors.textSoft }]}>
            History, importance & traditions
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => onOpenFestivalInfo(activeFestival)}
          activeOpacity={0.8}
        >
          <Text style={[styles.seeAll, { color: accent }]}>Full guide</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => onOpenFestivalInfo(activeFestival)}
        style={[
          styles.infoCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.infoHead}>
          <View style={[styles.infoIconBox, { backgroundColor: activeCatBg }]}>
            <Ionicons
              name={
                activeCatMeta.icon as React.ComponentProps<
                  typeof Ionicons
                >['name']
              }
              size={18}
              color={activeCatMeta.color}
            />
          </View>
          <View style={styles.infoHeadText}>
            <Text style={[styles.infoTitle, { color: colors.text }]}>
              {activeFestival.category} Festival Heritage
            </Text>
            <Text style={[styles.infoSub, { color: colors.textSoft }]}>
              Tap to explore all categories & details
            </Text>
          </View>
          <Ionicons
            name="chevron-forward"
            size={18}
            color={colors.textSoft}
          />
        </View>

        <View style={styles.infoBlock}>
          <Text style={[styles.infoLabel, { color: activeCatMeta.color }]}>
            HISTORY
          </Text>
          <Text
            style={[styles.infoBody, { color: colors.textMuted }]}
            numberOfLines={2}
          >
            {activeGuide.history}
          </Text>
        </View>

        <View style={styles.infoBlock}>
          <Text style={[styles.infoLabel, { color: activeCatMeta.color }]}>
            IMPORTANCE
          </Text>
          <Text
            style={[styles.infoBody, { color: colors.textMuted }]}
            numberOfLines={2}
          >
            {activeGuide.importance}
          </Text>
        </View>

        <View style={styles.infoTraditionWrap}>
          {activeGuide.traditions.slice(0, 2).map((t, i) => (
            <View
              key={i}
              style={[styles.infoTraditionRow, { backgroundColor: colors.surfaceAlt }]}
            >
              <Ionicons
                name="sparkles"
                size={12}
                color={activeCatMeta.color}
              />
              <Text
                style={[styles.infoTraditionText, { color: colors.text }]}
                numberOfLines={1}
              >
                {t}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.infoFooterRow}>
          <View style={styles.infoMetaItem}>
            <Ionicons name="time-outline" size={13} color={colors.textSoft} />
            <Text
              style={[styles.infoMetaText, { color: colors.textMuted }]}
              numberOfLines={1}
            >
              {activeGuide.celebration.timing}
            </Text>
          </View>
        </View>
      </TouchableOpacity>

      {/* Unified Upcoming Activities (Pending Tasks, Events & Milestones) */}
      <UpcomingActivitiesCard
        scope="active"
        onEditEvent={onEditEvent}
        onEditTask={onEditTask}
        maxItems={6}
      />

      {/* Upcoming Events Showcase */}
      <View style={styles.sectionHeader}>
        <View>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Upcoming Events
          </Text>
          <Text style={[styles.sectionSub, { color: colors.textSoft }]}>
            {activeFestival.name} lineup & highlights
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => onNavigate('schedule')}
          activeOpacity={0.8}
        >
          <Text style={[styles.seeAll, { color: accent }]}>See all</Text>
        </TouchableOpacity>
      </View>

      {festivalEvents.length > 0 && (
        <FilterChips
          options={dayFilterOptions}
          selected={effectiveFilter}
          onSelect={setEventFilter}
        />
      )}

      {upcomingEvents.length === 0 ? (
        <EmptyState
          icon="calendar-outline"
          title={
            festivalEvents.length === 0
              ? 'No upcoming events yet'
              : 'No events in this filter'
          }
          subtitle={
            festivalEvents.length === 0
              ? `Add concerts, talks, sports, or food stalls for ${activeFestival.name}.`
              : 'Switch back to All to see the full lineup.'
          }
          actionLabel="Add Event"
          onAction={onQuickAddEvent}
        />
      ) : (
        <View style={styles.listGap}>
          {upcomingEvents.map((ev) => {
            const meta = EVENT_CATEGORY_META[ev.category];
            const chipBg =
              state.themeMode === 'dark' ? meta.bgDark : meta.bgLight;
            return (
              <TouchableOpacity
                key={ev.id}
                activeOpacity={0.86}
                onPress={() => onEditEvent(ev)}
                style={[
                  styles.eventCard,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ]}
              >
                {/* Time & Day Tile */}
                <View style={[styles.timeTile, { backgroundColor: chipBg }]}>
                  <Text
                    style={[styles.timeTileDay, { color: meta.color }]}
                    numberOfLines={1}
                  >
                    {ev.day}
                  </Text>
                  <Ionicons
                    name={
                      meta.icon as React.ComponentProps<typeof Ionicons>['name']
                    }
                    size={18}
                    color={meta.color}
                  />
                  <Text
                    style={[styles.timeTileHour, { color: colors.text }]}
                    numberOfLines={1}
                  >
                    {ev.time}
                  </Text>
                </View>

                <View style={styles.eventInfo}>
                  <View style={styles.eventBadgeRow}>
                    <View
                      style={[
                        styles.eventCatTag,
                        { backgroundColor: chipBg },
                      ]}
                    >
                      <Text
                        style={[styles.eventCatText, { color: meta.color }]}
                      >
                        {ev.category}
                      </Text>
                    </View>
                  </View>

                  <Text
                    style={[styles.eventTitle, { color: colors.text }]}
                    numberOfLines={1}
                  >
                    {ev.title}
                  </Text>

                  <View style={styles.eventVenueRow}>
                    <Ionicons
                      name="location-outline"
                      size={12}
                      color={colors.textSoft}
                    />
                    <Text
                      style={[styles.eventVenue, { color: colors.textMuted }]}
                      numberOfLines={1}
                    >
                      {ev.venue}
                    </Text>
                  </View>

                  {ev.notes ? (
                    <Text
                      style={[styles.eventNotes, { color: colors.textSoft }]}
                      numberOfLines={1}
                    >
                      {ev.notes}
                    </Text>
                  ) : null}
                </View>

                <TouchableOpacity
                  onPress={() => toggleEventSaved(ev.id)}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  style={[
                    styles.starBtn,
                    {
                      backgroundColor: ev.saved
                        ? colors.warningSoft
                        : colors.surfaceAlt,
                    },
                  ]}
                  accessibilityLabel={
                    ev.saved ? 'Remove from starred' : 'Star event'
                  }
                >
                  <Ionicons
                    name={ev.saved ? 'star' : 'star-outline'}
                    size={17}
                    color={ev.saved ? colors.warning : colors.textSoft}
                  />
                </TouchableOpacity>
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      {/* Priority Tasks Preview */}
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Team Checklist
        </Text>
        <TouchableOpacity onPress={() => onNavigate('tasks')}>
          <Text style={[styles.seeAll, { color: accent }]}>Open list</Text>
        </TouchableOpacity>
      </View>

      {previewTasks.length === 0 ? (
        <View
          style={[
            styles.emptyInline,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Ionicons
            name="checkmark-circle"
            size={20}
            color={colors.success}
          />
          <Text style={[styles.emptyInlineText, { color: colors.success }]}>
            All tasks complete! Your team is fest-ready.
          </Text>
        </View>
      ) : (
        <View style={styles.listGap}>
          {previewTasks.map((task) => {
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
                  },
                ]}
              >
                <TouchableOpacity
                  onPress={() => toggleTaskDone(task.id)}
                  style={[styles.checkCircle, { borderColor: colors.border }]}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  {task.done && (
                    <Ionicons
                      name="checkmark"
                      size={14}
                      color={colors.success}
                    />
                  )}
                </TouchableOpacity>
                <View style={styles.taskInfo}>
                  <Text
                    style={[styles.taskTitle, { color: colors.text }]}
                    numberOfLines={1}
                  >
                    {task.title}
                  </Text>
                  <Text style={[styles.taskMeta, { color: colors.textSoft }]}>
                    {task.assignee} •{' '}
                    {
                      getDeadlineBadge(task.dueDate, task.dueLabel, task.done)
                        .text
                    }
                  </Text>
                </View>
                <View style={[styles.priorityTag, { backgroundColor: pBg }]}>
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
    paddingTop: 4,
    paddingBottom: 30,
    gap: 14,
  },
  heroCard: {
    borderRadius: 24,
    padding: 20,
    overflow: 'hidden',
    position: 'relative',
    gap: 12,
  },
  glowOrbOne: {
    position: 'absolute',
    width: 170,
    height: 170,
    borderRadius: 85,
    top: -60,
    right: -45,
  },
  glowOrbTwo: {
    position: 'absolute',
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: 'rgba(124, 58, 237, 0.28)',
    bottom: -45,
    left: -25,
  },
  sparkleCorner: {
    position: 'absolute',
    bottom: 14,
    right: 16,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  manageBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTagline: {
    color: 'rgba(255,255,255,0.86)',
    fontSize: 13,
    lineHeight: 19,
    maxWidth: 310,
  },
  heroPillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 2,
  },
  heroStatPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.13)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
  },
  heroStatText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  sectionSub: {
    fontSize: 12,
    marginTop: 1,
  },
  seeAll: {
    fontSize: 13,
    fontWeight: '700',
    paddingBottom: 2,
  },
  searchSection: {
    gap: 6,
  },
  reminderBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 16,
    padding: 12,
    gap: 11,
  },
  reminderIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reminderBody: {
    flex: 1,
    gap: 1,
  },
  reminderTitle: {
    fontSize: 13,
    fontWeight: '800',
  },
  reminderSub: {
    fontSize: 11,
    fontWeight: '600',
  },
  searchMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  searchMetaText: {
    fontSize: 12,
    fontWeight: '600',
  },
  clearLink: {
    fontSize: 12,
    fontWeight: '700',
  },
  noFestBox: {
    borderWidth: 1,
    borderRadius: 20,
    paddingVertical: 22,
    paddingHorizontal: 18,
    alignItems: 'center',
    gap: 6,
  },
  noFestTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  noFestSub: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 17,
  },
  quickSugRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 6,
  },
  quickSugPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  catCarousel: {
    gap: 10,
    paddingRight: 10,
  },
  catCard: {
    width: 108,
    borderRadius: 18,
    borderWidth: 1,
    padding: 12,
    gap: 5,
  },
  catIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  catCardTitle: {
    fontSize: 13,
    fontWeight: '800',
  },
  catCardCount: {
    fontSize: 11,
    fontWeight: '600',
  },
  festCatPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    marginBottom: 2,
  },
  festCatPillText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  festCarousel: {
    gap: 12,
    paddingRight: 10,
  },
  festCard: {
    width: 248,
    borderRadius: 22,
    padding: 16,
    borderWidth: 2,
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'space-between',
    gap: 12,
  },
  festCoverBg: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  festCoverOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  festBubbleLg: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255,255,255,0.14)',
    top: -42,
    right: -32,
  },
  festBubbleSm: {
    position: 'absolute',
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(255,255,255,0.1)',
    bottom: -24,
    left: -14,
  },
  festTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  festTopRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  festHeartBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(0,0,0,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  favRowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 16,
    padding: 10,
    gap: 11,
  },
  favThumb: {
    width: 52,
    height: 52,
    borderRadius: 12,
  },
  favBody: {
    flex: 1,
    gap: 2,
  },
  favMetaTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  favCatPill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
  },
  favCatText: {
    fontSize: 10,
    fontWeight: '700',
  },
  favDate: {
    fontSize: 10,
    fontWeight: '600',
  },
  favTitle: {
    fontSize: 14,
    fontWeight: '800',
  },
  favCampus: {
    fontSize: 11,
  },
  favHeartBtn: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countdownBadge: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.22)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  countdownBadgeNum: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
  },
  countdownBadgeCap: {
    color: 'rgba(255,255,255,0.92)',
    fontSize: 10,
    fontWeight: '600',
  },
  activeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  activeBadgeText: {
    fontSize: 10,
    fontWeight: '800',
  },
  switchHintBadge: {
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  switchHintText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  festMainInfo: {
    gap: 3,
  },
  festName: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  festTagline: {
    color: 'rgba(255,255,255,0.88)',
    fontSize: 12,
    marginBottom: 4,
  },
  festMetaLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  festMetaText: {
    color: 'rgba(255,255,255,0.94)',
    fontSize: 11,
    fontWeight: '600',
    flex: 1,
  },
  festFooterRow: {
    flexDirection: 'row',
    gap: 6,
  },
  festMiniStat: {
    backgroundColor: 'rgba(0,0,0,0.14)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  festMiniText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  addFestCard: {
    width: 146,
    borderRadius: 22,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  addFestCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addFestTitle: {
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
  addFestSub: {
    fontSize: 11,
    textAlign: 'center',
    lineHeight: 15,
  },
  quickRow: {
    flexDirection: 'row',
    gap: 10,
  },
  quickBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 11,
    paddingHorizontal: 8,
    borderRadius: 16,
    borderWidth: 1,
  },
  quickIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  snapshotCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  snapshotTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  snapshotTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    flex: 1,
  },
  snapshotDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  snapshotTitle: {
    fontSize: 14,
    fontWeight: '800',
    flexShrink: 1,
  },
  snapshotActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  editPlanPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  editPlanText: {
    fontSize: 11,
    fontWeight: '700',
  },
  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metricCol: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  metricDivider: {
    width: 1,
    height: 30,
  },
  metricNum: {
    fontSize: 17,
    fontWeight: '800',
  },
  metricLbl: {
    fontSize: 11,
    fontWeight: '600',
  },
  barRow: {
    flexDirection: 'row',
    gap: 12,
  },
  barCol: {
    flex: 1,
    gap: 5,
  },
  barLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  listGap: {
    gap: 10,
  },
  eventCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 18,
    padding: 12,
    gap: 12,
  },
  timeTile: {
    width: 68,
    borderRadius: 14,
    paddingVertical: 8,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  timeTileDay: {
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  timeTileHour: {
    fontSize: 10,
    fontWeight: '700',
  },
  eventInfo: {
    flex: 1,
    gap: 3,
  },
  eventBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  eventCatTag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  eventCatText: {
    fontSize: 10,
    fontWeight: '700',
  },
  eventTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  eventVenueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  eventVenue: {
    fontSize: 12,
    fontWeight: '500',
    flex: 1,
  },
  eventNotes: {
    fontSize: 11,
  },
  starBtn: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 16,
    padding: 13,
    gap: 12,
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskInfo: {
    flex: 1,
    gap: 2,
  },
  taskTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  taskMeta: {
    fontSize: 12,
  },
  priorityTag: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  emptyInline: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  emptyInlineText: {
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  funBanner: {
    borderRadius: 20,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  funBubble: {
    position: 'absolute',
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: 'rgba(255,255,255,0.14)',
    top: -40,
    right: -25,
  },
  funIconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  funBody: {
    flex: 1,
    gap: 2,
  },
  funTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  funSub: {
    color: 'rgba(255,255,255,0.88)',
    fontSize: 11,
    lineHeight: 16,
  },
  infoCard: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 15,
    gap: 11,
  },
  infoHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  infoIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoHeadText: {
    flex: 1,
    gap: 1,
  },
  infoTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  infoSub: {
    fontSize: 11,
  },
  infoBlock: {
    gap: 3,
  },
  infoLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  infoBody: {
    fontSize: 12,
    lineHeight: 18,
  },
  infoTraditionWrap: {
    gap: 6,
  },
  infoTraditionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
  },
  infoTraditionText: {
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  infoFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  infoMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flex: 1,
  },
  infoMetaText: {
    fontSize: 11,
    fontWeight: '600',
    flex: 1,
  },
});
