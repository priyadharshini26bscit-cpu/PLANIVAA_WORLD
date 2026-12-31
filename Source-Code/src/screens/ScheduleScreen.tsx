import React, { useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { EmptyState } from '../components/EmptyState';
import { FilterChips } from '../components/FilterChips';
import { usePlaniva } from '../store';
import { EVENT_CATEGORY_META } from '../theme';
import { EVENT_CATEGORIES, EventCategory, FestEvent } from '../types';

interface ScheduleScreenProps {
  onAddEvent: () => void;
  onEditEvent: (event: FestEvent) => void;
}

type CategoryFilter = 'All' | 'Starred' | EventCategory;

export const ScheduleScreen: React.FC<ScheduleScreenProps> = ({
  onAddEvent,
  onEditEvent,
}) => {
  const { state, colors, activeFestival, festivalEvents, toggleEventSaved } =
    usePlaniva();
  const accent = activeFestival.accentColor || colors.primary;

  const [query, setQuery] = useState('');
  const [selectedDay, setSelectedDay] = useState<string>('All Days');
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryFilter>('All');

  const dayOptions = useMemo(() => {
    const unique = Array.from(new Set(festivalEvents.map((e) => e.day))).sort();
    return ['All Days', ...unique];
  }, [festivalEvents]);

  const categoryOptions: CategoryFilter[] = [
    'All',
    'Starred',
    ...EVENT_CATEGORIES,
  ];

  const filteredEvents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return festivalEvents.filter((ev) => {
      if (selectedDay !== 'All Days' && ev.day !== selectedDay) return false;
      if (selectedCategory === 'Starred' && !ev.saved) return false;
      if (
        selectedCategory !== 'All' &&
        selectedCategory !== 'Starred' &&
        ev.category !== selectedCategory
      ) {
        return false;
      }
      if (q) {
        const hay = `${ev.title} ${ev.venue} ${ev.category} ${ev.notes}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [festivalEvents, query, selectedDay, selectedCategory]);

  const groupedByDay = useMemo(() => {
    const map = new Map<string, FestEvent[]>();
    filteredEvents.forEach((ev) => {
      const list = map.get(ev.day) ?? [];
      list.push(ev);
      map.set(ev.day, list);
    });
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [filteredEvents]);

  return (
    <View style={styles.root}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.title, { color: colors.text }]}>Schedule</Text>
            <Text style={[styles.subtitle, { color: colors.textSoft }]}>
              {festivalEvents.length} events for {activeFestival.name}
            </Text>
          </View>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={onAddEvent}
            style={[styles.addBtn, { backgroundColor: accent }]}
          >
            <Ionicons name="add" size={18} color="#FFFFFF" />
            <Text style={styles.addBtnText}>Add</Text>
          </TouchableOpacity>
        </View>

        {/* Search Input */}
        <View
          style={[
            styles.searchWrap,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Ionicons name="search-outline" size={18} color={colors.textSoft} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search events, venues, or notes..."
            placeholderTextColor={colors.textSoft}
            style={[styles.searchInput, { color: colors.text }]}
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')}>
              <Ionicons
                name="close-circle"
                size={18}
                color={colors.textSoft}
              />
            </TouchableOpacity>
          )}
        </View>

        {/* Day Filters */}
        {dayOptions.length > 2 && (
          <FilterChips
            options={dayOptions}
            selected={selectedDay}
            onSelect={setSelectedDay}
          />
        )}

        {/* Category Filters */}
        <FilterChips
          options={categoryOptions}
          selected={selectedCategory}
          onSelect={setSelectedCategory}
        />

        {/* Grouped Event List */}
        {groupedByDay.length === 0 ? (
          <EmptyState
            icon="calendar-outline"
            title="No matching events"
            subtitle={
              festivalEvents.length === 0
                ? 'Add competitions, performances, workshops, or food stalls to build your fest lineup.'
                : 'Try clearing your search or switching category filters.'
            }
            actionLabel="Add Event"
            onAction={onAddEvent}
          />
        ) : (
          groupedByDay.map(([day, list]) => (
            <View key={day} style={styles.dayGroup}>
              <View style={styles.dayHeader}>
                <View
                  style={[styles.dayDot, { backgroundColor: accent }]}
                />
                <Text style={[styles.dayTitle, { color: colors.text }]}>
                  {day}
                </Text>
                <Text style={[styles.dayCount, { color: colors.textSoft }]}>
                  {list.length} {list.length === 1 ? 'event' : 'events'}
                </Text>
              </View>

              {list.map((ev) => {
                const meta = EVENT_CATEGORY_META[ev.category];
                const chipBg =
                  state.themeMode === 'dark' ? meta.bgDark : meta.bgLight;
                return (
                  <TouchableOpacity
                    key={ev.id}
                    activeOpacity={0.85}
                    onPress={() => onEditEvent(ev)}
                    style={[
                      styles.card,
                      {
                        backgroundColor: colors.surface,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.stripe,
                        { backgroundColor: meta.color },
                      ]}
                    />
                    <View style={styles.cardBody}>
                      <View style={styles.cardTop}>
                        <View
                          style={[
                            styles.categoryPill,
                            { backgroundColor: chipBg },
                          ]}
                        >
                          <Ionicons
                            name={
                              meta.icon as React.ComponentProps<
                                typeof Ionicons
                              >['name']
                            }
                            size={12}
                            color={meta.color}
                          />
                          <Text
                            style={[
                              styles.categoryText,
                              { color: meta.color },
                            ]}
                          >
                            {ev.category}
                          </Text>
                        </View>
                        <TouchableOpacity
                          onPress={() => toggleEventSaved(ev.id)}
                          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        >
                          <Ionicons
                            name={ev.saved ? 'star' : 'star-outline'}
                            size={20}
                            color={ev.saved ? colors.warning : colors.textSoft}
                          />
                        </TouchableOpacity>
                      </View>

                      <Text style={[styles.cardTitle, { color: colors.text }]}>
                        {ev.title}
                      </Text>

                      <View style={styles.metaRow}>
                        <Ionicons
                          name="time-outline"
                          size={14}
                          color={colors.textSoft}
                        />
                        <Text
                          style={[styles.metaText, { color: colors.textMuted }]}
                        >
                          {ev.time}
                        </Text>
                        <Text style={{ color: colors.border }}>•</Text>
                        <Ionicons
                          name="location-outline"
                          size={14}
                          color={colors.textSoft}
                        />
                        <Text
                          style={[
                            styles.metaText,
                            styles.flex1,
                            { color: colors.textMuted },
                          ]}
                          numberOfLines={1}
                        >
                          {ev.venue}
                        </Text>
                      </View>

                      {ev.notes ? (
                        <Text
                          style={[styles.notes, { color: colors.textSoft }]}
                          numberOfLines={2}
                        >
                          {ev.notes}
                        </Text>
                      ) : null}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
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
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 44,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
  },
  dayGroup: {
    gap: 9,
    marginTop: 4,
  },
  dayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  dayDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  dayTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  dayCount: {
    fontSize: 12,
    fontWeight: '600',
  },
  card: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 18,
    overflow: 'hidden',
  },
  stripe: {
    width: 5,
  },
  cardBody: {
    flex: 1,
    padding: 14,
    gap: 7,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '700',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  metaText: {
    fontSize: 12,
    fontWeight: '600',
  },
  flex1: {
    flex: 1,
  },
  notes: {
    fontSize: 12,
    lineHeight: 17,
  },
});
