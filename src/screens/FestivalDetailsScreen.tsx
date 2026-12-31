import React, { useMemo } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ProgressBar } from '../components/ProgressBar';
import { getFestivalCoverImage } from '../festivalImages';
import { getFestivalGuide } from '../festivalInfoData';
import { usePlaniva } from '../store';
import {
  EVENT_CATEGORY_META,
  FESTIVAL_CATEGORY_META,
  MILESTONE_STATUS_META,
} from '../theme';
import { Festival, FestEvent, Milestone, TabKey } from '../types';
import {
  formatCountdownLabel,
  formatCurrency,
  formatDateRange,
  formatShortDate,
} from '../utils';

interface FestivalDetailsScreenProps {
  festival: Festival;
  onBack: () => void;
  onNavigateTab: (tab: TabKey) => void;
  onEditFestival: () => void;
  onDeleteFestival: () => void;
  canDelete: boolean;
  onAddEvent: () => void;
  onEditEvent: (event: FestEvent) => void;
  onAddMilestone: () => void;
  onEditMilestone: (milestone: Milestone) => void;
  onOpenReport: () => void;
}

export const FestivalDetailsScreen: React.FC<FestivalDetailsScreenProps> = ({
  festival,
  onBack,
  onNavigateTab,
  onEditFestival,
  onDeleteFestival,
  canDelete,
  onAddEvent,
  onEditEvent,
  onAddMilestone,
  onEditMilestone,
  onOpenReport,
}) => {
  const insets = useSafeAreaInsets();
  const {
    state,
    colors,
    activeFestival,
    setActiveFestival,
    toggleFestivalFavorite,
    toggleEventSaved,
    cycleMilestoneStatus,
  } = usePlaniva();

  const isActive = festival.id === activeFestival.id;
  const catMeta = FESTIVAL_CATEGORY_META[festival.category];
  const catBg = state.themeMode === 'dark' ? catMeta.bgDark : catMeta.bgLight;
  const coverSource = getFestivalCoverImage(festival.category);
  const countdown = formatCountdownLabel(festival.date);
  const guide = useMemo(() => getFestivalGuide(festival), [festival]);

  const festEvents = useMemo(
    () => state.events.filter((e) => e.festivalId === festival.id),
    [state.events, festival.id]
  );

  const festTasks = useMemo(
    () => state.tasks.filter((t) => t.festivalId === festival.id),
    [state.tasks, festival.id]
  );

  const festMilestones = useMemo(
    () =>
      state.milestones
        .filter((m) => m.festivalId === festival.id)
        .sort((a, b) => a.targetDate.localeCompare(b.targetDate)),
    [state.milestones, festival.id]
  );

  const doneTasks = festTasks.filter((t) => t.done).length;
  const taskRatio = festTasks.length > 0 ? doneTasks / festTasks.length : 0;

  const spent = useMemo(
    () =>
      state.expenses
        .filter((x) => x.festivalId === festival.id)
        .reduce((sum, x) => sum + x.amount, 0),
    [state.expenses, festival.id]
  );
  const budgetRatio =
    festival.budgetLimit > 0 ? spent / festival.budgetLimit : 0;
  const overBudget = spent > festival.budgetLimit;

  const descriptionText =
    festival.description?.trim() || `${guide.history}`;

  const handleOpenTab = (tab: TabKey) => {
    setActiveFestival(festival.id);
    onBack();
    onNavigateTab(tab);
  };

  return (
    <View style={[styles.outer, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom + 24, 34) },
        ]}
      >
        <View style={styles.shell}>
          {/* Cover Image Hero */}
          <View style={styles.heroWrap}>
            <Image
              source={coverSource}
              style={styles.coverImage}
              resizeMode="cover"
            />
            <View style={styles.heroScrim} />

            {/* Floating Top Bar */}
            <View
              style={[
                styles.heroTopBar,
                { paddingTop: Math.max(insets.top + 8, 16) },
              ]}
            >
              <TouchableOpacity
                onPress={onBack}
                activeOpacity={0.82}
                style={styles.glassBtn}
                accessibilityLabel="Go back"
              >
                <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
              </TouchableOpacity>

              <View style={styles.heroTopRight}>
                <View
                  style={[
                    styles.countdownGlass,
                    { backgroundColor: festival.accentColor },
                  ]}
                >
                  <Text style={styles.countdownGlassText}>
                    {countdown.value} {countdown.caption}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => toggleFestivalFavorite(festival.id)}
                  activeOpacity={0.82}
                  style={[
                    styles.glassBtn,
                    festival.favorite && {
                      backgroundColor: 'rgba(239, 68, 68, 0.78)',
                    },
                  ]}
                  accessibilityLabel={
                    festival.favorite
                      ? `Remove ${festival.name} from favorites`
                      : `Save ${festival.name} to favorites`
                  }
                >
                  <Ionicons
                    name={festival.favorite ? 'heart' : 'heart-outline'}
                    size={18}
                    color="#FFFFFF"
                  />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => {
                    setActiveFestival(festival.id);
                    onEditFestival();
                  }}
                  activeOpacity={0.82}
                  style={styles.glassBtn}
                  accessibilityLabel="Edit festival"
                >
                  <Ionicons name="create-outline" size={18} color="#FFFFFF" />
                </TouchableOpacity>
                {canDelete && (
                  <TouchableOpacity
                    onPress={onDeleteFestival}
                    activeOpacity={0.82}
                    style={[
                      styles.glassBtn,
                      { backgroundColor: 'rgba(239, 68, 68, 0.72)' },
                    ]}
                    accessibilityLabel={`Delete ${festival.name}`}
                  >
                    <Ionicons name="trash-outline" size={17} color="#FFFFFF" />
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {/* Bottom Title Overlay */}
            <View style={styles.heroBottom}>
              <View style={styles.heroBadgeRow}>
                <View
                  style={[styles.heroCatPill, { backgroundColor: catMeta.color }]}
                >
                  <Ionicons
                    name={
                      catMeta.icon as React.ComponentProps<
                        typeof Ionicons
                      >['name']
                    }
                    size={12}
                    color="#FFFFFF"
                  />
                  <Text style={styles.heroCatText}>{festival.category}</Text>
                </View>
                {isActive && (
                  <View style={styles.heroActivePill}>
                    <Ionicons
                      name="checkmark-circle"
                      size={12}
                      color="#34D399"
                    />
                    <Text style={styles.heroActiveText}>Active Fest</Text>
                  </View>
                )}
              </View>

              <Text style={styles.heroTitle}>{festival.name}</Text>
              <Text style={styles.heroTagline}>{festival.tagline}</Text>
            </View>
          </View>

          <View style={styles.body}>
            {/* Dates, Venue & Team Info Cards */}
            <View
              style={[
                styles.metaCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <View style={styles.metaRow}>
                <View
                  style={[styles.metaIcon, { backgroundColor: catBg }]}
                >
                  <Ionicons
                    name="calendar-outline"
                    size={18}
                    color={catMeta.color}
                  />
                </View>
                <View style={styles.metaTextWrap}>
                  <Text style={[styles.metaLabel, { color: colors.textSoft }]}>
                    FESTIVAL DATES
                  </Text>
                  <Text style={[styles.metaValue, { color: colors.text }]}>
                    {formatDateRange(festival.date, festival.endDate)}
                  </Text>
                </View>
              </View>

              <View
                style={[styles.metaDivider, { backgroundColor: colors.border }]}
              />

              <View style={styles.metaRow}>
                <View
                  style={[styles.metaIcon, { backgroundColor: catBg }]}
                >
                  <Ionicons
                    name="location-outline"
                    size={18}
                    color={catMeta.color}
                  />
                </View>
                <View style={styles.metaTextWrap}>
                  <Text style={[styles.metaLabel, { color: colors.textSoft }]}>
                    VENUE & CAMPUS
                  </Text>
                  <Text style={[styles.metaValue, { color: colors.text }]}>
                    {festival.campus}
                  </Text>
                </View>
              </View>

              <View
                style={[styles.metaDivider, { backgroundColor: colors.border }]}
              />

              <View style={styles.metaRow}>
                <View
                  style={[styles.metaIcon, { backgroundColor: catBg }]}
                >
                  <Ionicons
                    name="people-outline"
                    size={18}
                    color={catMeta.color}
                  />
                </View>
                <View style={styles.metaTextWrap}>
                  <Text style={[styles.metaLabel, { color: colors.textSoft }]}>
                    ORGANIZING TEAM
                  </Text>
                  <Text style={[styles.metaValue, { color: colors.text }]}>
                    {festival.teamSize}{' '}
                    {festival.teamSize === 1 ? 'student' : 'students'} • Budget{' '}
                    {formatCurrency(festival.budgetLimit, festival.currency)}
                  </Text>
                </View>
              </View>
            </View>

            {/* Primary Action Row */}
            <View style={styles.actionRow}>
              {!isActive ? (
                <TouchableOpacity
                  onPress={() => setActiveFestival(festival.id)}
                  activeOpacity={0.85}
                  style={[
                    styles.primaryBtn,
                    { backgroundColor: festival.accentColor },
                  ]}
                >
                  <Ionicons
                    name="checkmark-circle-outline"
                    size={17}
                    color="#FFFFFF"
                  />
                  <Text style={styles.primaryBtnText}>Set as Active</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  onPress={() => handleOpenTab('schedule')}
                  activeOpacity={0.85}
                  style={[
                    styles.primaryBtn,
                    { backgroundColor: festival.accentColor },
                  ]}
                >
                  <Ionicons name="calendar-outline" size={17} color="#FFFFFF" />
                  <Text style={styles.primaryBtnText}>Open Schedule</Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                onPress={() => {
                  setActiveFestival(festival.id);
                  onAddEvent();
                }}
                activeOpacity={0.85}
                style={[
                  styles.secondaryBtn,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Ionicons name="add" size={18} color={festival.accentColor} />
                <Text style={[styles.secondaryBtnText, { color: colors.text }]}>
                  Add Event
                </Text>
              </TouchableOpacity>
            </View>

            {/* Description Card */}
            <View
              style={[
                styles.sectionCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                About {festival.name}
              </Text>
              <Text style={[styles.bodyText, { color: colors.textMuted }]}>
                {descriptionText}
              </Text>
            </View>

            {/* Progress Snapshot */}
            <View
              style={[
                styles.sectionCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <View style={styles.sectionHeadRow}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>
                  Planning Progress
                </Text>
                <View style={styles.headLinks}>
                  <TouchableOpacity onPress={onOpenReport}>
                    <Text
                      style={[styles.linkText, { color: festival.accentColor }]}
                    >
                      Report
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleOpenTab('tasks')}>
                    <Text
                      style={[styles.linkText, { color: colors.textMuted }]}
                    >
                      Tasks
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.progressBlock}>
                <View style={styles.progressTop}>
                  <Text
                    style={[styles.progressLbl, { color: colors.textMuted }]}
                  >
                    Tasks Done ({doneTasks}/{festTasks.length})
                  </Text>
                  <Text
                    style={[styles.progressPct, { color: colors.success }]}
                  >
                    {Math.round(taskRatio * 100)}%
                  </Text>
                </View>
                <ProgressBar
                  progress={taskRatio}
                  trackColor={colors.surfaceAlt}
                  fillColor={colors.success}
                  height={8}
                />
              </View>

              <View style={styles.progressBlock}>
                <View style={styles.progressTop}>
                  <Text
                    style={[styles.progressLbl, { color: colors.textMuted }]}
                  >
                    Budget ({formatCurrency(spent, festival.currency)} of{' '}
                    {formatCurrency(festival.budgetLimit, festival.currency)})
                  </Text>
                  <Text
                    style={[
                      styles.progressPct,
                      {
                        color: overBudget
                          ? colors.danger
                          : festival.accentColor,
                      },
                    ]}
                  >
                    {overBudget
                      ? 'Over'
                      : `${Math.round(budgetRatio * 100)}%`}
                  </Text>
                </View>
                <ProgressBar
                  progress={budgetRatio}
                  trackColor={colors.surfaceAlt}
                  fillColor={overBudget ? colors.danger : festival.accentColor}
                  height={8}
                />
              </View>
            </View>

            {/* Milestones Section */}
            <View style={styles.sectionHeadRow}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Milestones ({festMilestones.length})
              </Text>
              <TouchableOpacity onPress={onAddMilestone}>
                <Text
                  style={[styles.linkText, { color: festival.accentColor }]}
                >
                  + Add
                </Text>
              </TouchableOpacity>
            </View>

            {festMilestones.length === 0 ? (
              <View
                style={[
                  styles.emptyBox,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Text style={[styles.emptyText, { color: colors.textMuted }]}>
                  No milestones yet for {festival.name}.
                </Text>
              </View>
            ) : (
              <View style={styles.eventList}>
                {festMilestones.map((ms) => {
                  const sMeta = MILESTONE_STATUS_META[ms.status];
                  const sBg =
                    state.themeMode === 'dark' ? sMeta.bgDark : sMeta.bgLight;
                  return (
                    <TouchableOpacity
                      key={ms.id}
                      activeOpacity={0.85}
                      onPress={() => onEditMilestone(ms)}
                      style={[
                        styles.eventRow,
                        {
                          backgroundColor: colors.surface,
                          borderColor: colors.border,
                        },
                      ]}
                    >
                      <View
                        style={[styles.eventIconBox, { backgroundColor: sBg }]}
                      >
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
                      <View style={styles.eventInfo}>
                        <Text
                          style={[styles.eventTitle, { color: colors.text }]}
                          numberOfLines={1}
                        >
                          {ms.title}
                        </Text>
                        <Text
                          style={[
                            styles.eventMeta,
                            { color: colors.textMuted },
                          ]}
                          numberOfLines={1}
                        >
                          Target: {formatShortDate(ms.targetDate)}
                        </Text>
                      </View>
                      <TouchableOpacity
                        onPress={() => cycleMilestoneStatus(ms.id)}
                        style={[styles.msStatusChip, { backgroundColor: sBg }]}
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

            {/* Scheduled Events for this Festival */}
            <View style={styles.sectionHeadRow}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Events Lineup ({festEvents.length})
              </Text>
              <TouchableOpacity
                onPress={() => {
                  setActiveFestival(festival.id);
                  onAddEvent();
                }}
              >
                <Text
                  style={[styles.linkText, { color: festival.accentColor }]}
                >
                  + Add
                </Text>
              </TouchableOpacity>
            </View>

            {festEvents.length === 0 ? (
              <View
                style={[
                  styles.emptyBox,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Text style={[styles.emptyText, { color: colors.textMuted }]}>
                  No events scheduled yet for {festival.name}.
                </Text>
              </View>
            ) : (
              <View style={styles.eventList}>
                {festEvents.map((ev) => {
                  const eMeta = EVENT_CATEGORY_META[ev.category];
                  const eBg =
                    state.themeMode === 'dark' ? eMeta.bgDark : eMeta.bgLight;
                  return (
                    <TouchableOpacity
                      key={ev.id}
                      activeOpacity={0.85}
                      onPress={() => {
                        setActiveFestival(festival.id);
                        onEditEvent(ev);
                      }}
                      style={[
                        styles.eventRow,
                        {
                          backgroundColor: colors.surface,
                          borderColor: colors.border,
                        },
                      ]}
                    >
                      <View
                        style={[styles.eventIconBox, { backgroundColor: eBg }]}
                      >
                        <Ionicons
                          name={
                            eMeta.icon as React.ComponentProps<
                              typeof Ionicons
                            >['name']
                          }
                          size={18}
                          color={eMeta.color}
                        />
                      </View>
                      <View style={styles.eventInfo}>
                        <Text
                          style={[styles.eventTitle, { color: colors.text }]}
                          numberOfLines={1}
                        >
                          {ev.title}
                        </Text>
                        <Text
                          style={[
                            styles.eventMeta,
                            { color: colors.textMuted },
                          ]}
                          numberOfLines={1}
                        >
                          {ev.day} • {ev.time} • {ev.venue}
                        </Text>
                      </View>
                      <TouchableOpacity
                        onPress={() => toggleEventSaved(ev.id)}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <Ionicons
                          name={ev.saved ? 'star' : 'star-outline'}
                          size={19}
                          color={ev.saved ? colors.warning : colors.textSoft}
                        />
                      </TouchableOpacity>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            {/* Heritage: History, Importance & Traditions */}
            <View
              style={[
                styles.sectionCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                History & Importance
              </Text>
              <Text style={[styles.miniHeading, { color: catMeta.color }]}>
                ORIGINS
              </Text>
              <Text style={[styles.bodyText, { color: colors.textMuted }]}>
                {guide.history}
              </Text>
              <Text style={[styles.miniHeading, { color: catMeta.color }]}>
                WHY IT MATTERS
              </Text>
              <Text style={[styles.bodyText, { color: colors.textMuted }]}>
                {guide.importance}
              </Text>
              <Text style={[styles.miniHeading, { color: catMeta.color }]}>
                KEY TRADITIONS
              </Text>
              <View style={styles.tradList}>
                {guide.traditions.map((item, idx) => (
                  <View key={idx} style={styles.tradRow}>
                    <View
                      style={[
                        styles.tradDot,
                        { backgroundColor: catMeta.color },
                      ]}
                    />
                    <Text
                      style={[styles.tradText, { color: colors.textMuted }]}
                    >
                      {item}
                    </Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Celebration Details Grid */}
            <View style={styles.gridWrap}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Celebration Details
              </Text>
              <View style={styles.gridRow}>
                <View
                  style={[
                    styles.detailTile,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Ionicons
                    name="time-outline"
                    size={16}
                    color={catMeta.color}
                  />
                  <Text style={[styles.tileTitle, { color: colors.text }]}>
                    Timing
                  </Text>
                  <Text style={[styles.tileText, { color: colors.textMuted }]}>
                    {guide.celebration.timing}
                  </Text>
                </View>
                <View
                  style={[
                    styles.detailTile,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Ionicons
                    name="shirt-outline"
                    size={16}
                    color={catMeta.color}
                  />
                  <Text style={[styles.tileTitle, { color: colors.text }]}>
                    Attire & Decor
                  </Text>
                  <Text style={[styles.tileText, { color: colors.textMuted }]}>
                    {guide.celebration.attireAndDecor}
                  </Text>
                </View>
              </View>
              <View style={styles.gridRow}>
                <View
                  style={[
                    styles.detailTile,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Ionicons
                    name="restaurant-outline"
                    size={16}
                    color={catMeta.color}
                  />
                  <Text style={[styles.tileTitle, { color: colors.text }]}>
                    Signature Foods
                  </Text>
                  <Text style={[styles.tileText, { color: colors.textMuted }]}>
                    {guide.celebration.signatureFoods}
                  </Text>
                </View>
                <View
                  style={[
                    styles.detailTile,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Ionicons
                    name="sparkles-outline"
                    size={16}
                    color={catMeta.color}
                  />
                  <Text style={[styles.tileTitle, { color: colors.text }]}>
                    Activities
                  </Text>
                  <Text style={[styles.tileText, { color: colors.textMuted }]}>
                    {guide.celebration.activities}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  outer: {
    flex: 1,
    alignItems: 'center',
  },
  scrollContent: {
    width: '100%',
    alignItems: 'center',
  },
  shell: {
    width: '100%',
    maxWidth: 540,
  },
  heroWrap: {
    width: '100%',
    height: 290,
    position: 'relative',
    justifyContent: 'space-between',
    overflow: 'hidden',
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  coverImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  heroScrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(18, 16, 36, 0.42)',
  },
  heroTopBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  heroTopRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  glassBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(18, 16, 36, 0.52)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
  },
  countdownGlass: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
  },
  countdownGlassText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  heroBottom: {
    paddingHorizontal: 18,
    paddingBottom: 20,
    gap: 5,
  },
  heroBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 2,
  },
  heroCatPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  heroCatText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  heroActivePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(18, 16, 36, 0.65)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  heroActiveText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: -0.4,
  },
  heroTagline: {
    color: 'rgba(255,255,255,0.92)',
    fontSize: 14,
    fontWeight: '500',
  },
  body: {
    paddingHorizontal: 18,
    paddingTop: 16,
    gap: 14,
  },
  metaCard: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 14,
    gap: 11,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  metaIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metaTextWrap: {
    flex: 1,
    gap: 1,
  },
  metaLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  metaValue: {
    fontSize: 14,
    fontWeight: '700',
  },
  metaDivider: {
    height: 1,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  primaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 13,
    borderRadius: 14,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderRadius: 14,
    borderWidth: 1,
  },
  secondaryBtnText: {
    fontSize: 14,
    fontWeight: '700',
  },
  sectionCard: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 16,
    gap: 9,
  },
  sectionHeadRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  linkText: {
    fontSize: 13,
    fontWeight: '700',
  },
  headLinks: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  bodyText: {
    fontSize: 13,
    lineHeight: 20,
  },
  miniHeading: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
    marginTop: 4,
  },
  progressBlock: {
    gap: 5,
  },
  progressTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressLbl: {
    fontSize: 12,
    fontWeight: '600',
  },
  progressPct: {
    fontSize: 12,
    fontWeight: '800',
  },
  emptyBox: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 13,
  },
  eventList: {
    gap: 9,
  },
  eventRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 16,
    padding: 12,
    gap: 11,
  },
  eventIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eventInfo: {
    flex: 1,
    gap: 2,
  },
  eventTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  eventMeta: {
    fontSize: 12,
  },
  msStatusChip: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
  },
  tradList: {
    gap: 7,
  },
  tradRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  tradDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    marginTop: 6,
  },
  tradText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
  },
  gridWrap: {
    gap: 9,
  },
  gridRow: {
    flexDirection: 'row',
    gap: 9,
  },
  detailTile: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 16,
    padding: 13,
    gap: 5,
  },
  tileTitle: {
    fontSize: 13,
    fontWeight: '800',
  },
  tileText: {
    fontSize: 11,
    lineHeight: 16,
  },
});
