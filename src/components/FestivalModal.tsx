import React, { useEffect, useState } from 'react';
import {
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getFestivalCoverImage } from '../festivalImages';
import { usePlaniva } from '../store';
import { FESTIVAL_CATEGORY_META } from '../theme';
import {
  ACCENT_OPTIONS,
  CURRENCY_OPTIONS,
  FESTIVAL_CATEGORIES,
  Festival,
  FestivalCategory,
} from '../types';
import {
  addDaysFromISO,
  addDaysToISO,
  formatDateRange,
  formatShortDate,
  isEndBeforeStart,
  isValidISODate,
} from '../utils';
import { ConfirmDeleteButton } from './ConfirmDeleteButton';
import { ModalSheet } from './ModalSheet';
import { SearchBar } from './SearchBar';

interface FestivalModalProps {
  visible: boolean;
  initialMode?: 'list' | 'create' | 'edit';
  editingFestivalId?: string;
  onRequestDelete?: (festival: Festival) => void;
  onSaved?: (message: string) => void;
  onClose: () => void;
}

type ModalMode = 'list' | 'create' | 'edit';

const STARTER_TASKS = [
  {
    title: 'Confirm campus venue & faculty permissions',
    description:
      'Submit event request letter and lock in date, hall access, and power setup.',
    assignee: 'Me',
    dueDate: addDaysToISO(3),
    dueLabel: 'In 3 days',
    priority: 'High' as const,
    done: false,
  },
  {
    title: 'Design event poster & share with student clubs',
    description:
      'Create a clean banner with date, venue, and registration contact details.',
    assignee: 'Team',
    dueDate: addDaysToISO(5),
    dueLabel: 'In 5 days',
    priority: 'Medium' as const,
    done: false,
  },
  {
    title: 'Assign volunteer roles & event-day shifts',
    description:
      'Split members across check-in, stage support, decor, and hospitality.',
    assignee: 'Team',
    dueDate: addDaysToISO(9),
    dueLabel: 'In 9 days',
    priority: 'Medium' as const,
    done: false,
  },
  {
    title: 'Review budget estimate & vendor quotes',
    description:
      'Compare quotes for lighting, printing, and snacks before confirming bookings.',
    assignee: 'Me',
    dueDate: addDaysToISO(11),
    dueLabel: 'Before fest',
    priority: 'High' as const,
    done: false,
  },
];

export const FestivalModal: React.FC<FestivalModalProps> = ({
  visible,
  initialMode = 'list',
  editingFestivalId,
  onRequestDelete,
  onSaved,
  onClose,
}) => {
  const {
    state,
    colors,
    activeFestival,
    setActiveFestival,
    addFestival,
    updateFestival,
    deleteFestival,
    resetDemoData,
  } = usePlaniva();

  const [mode, setMode] = useState<ModalMode>('list');
  const [targetEditId, setTargetEditId] = useState<string>(activeFestival.id);
  const [searchQuery, setSearchQuery] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState<FestivalCategory>('Cultural');
  const [campus, setCampus] = useState('');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(addDaysToISO(21));
  const [endDate, setEndDate] = useState(addDaysToISO(21));
  const [budgetLimit, setBudgetLimit] = useState('15000');
  const [teamSize, setTeamSize] = useState('6');
  const [currency, setCurrency] = useState('₹');
  const [accentColor, setAccentColor] = useState(ACCENT_OPTIONS[0]);
  const [includeStarterTasks, setIncludeStarterTasks] = useState(true);
  const [error, setError] = useState('');
  const [resetArmed, setResetArmed] = useState(false);

  const loadCreateDefaults = () => {
    setName('');
    setCategory('Cultural');
    setCampus('');
    setTagline('Student Festival');
    setDescription('');
    const nextDate = addDaysToISO(14);
    setDate(nextDate);
    setEndDate(addDaysFromISO(nextDate, 1));
    setBudgetLimit('15000');
    setTeamSize('6');
    setCurrency(activeFestival.currency || '₹');
    setAccentColor(FESTIVAL_CATEGORY_META.Cultural.color);
    setIncludeStarterTasks(true);
    setError('');
  };

  const loadEditDefaults = (fest: Festival) => {
    setTargetEditId(fest.id);
    setName(fest.name);
    setCategory(fest.category);
    setCampus(fest.campus);
    setTagline(fest.tagline);
    setDescription(fest.description ?? '');
    setDate(fest.date);
    setEndDate(fest.endDate || fest.date);
    setBudgetLimit(String(fest.budgetLimit));
    setTeamSize(String(fest.teamSize));
    setCurrency(fest.currency);
    setAccentColor(fest.accentColor);
    setError('');
  };

  useEffect(() => {
    if (!visible) return;
    setSearchQuery('');
    setResetArmed(false);
    setError('');
    if (initialMode === 'create') {
      loadCreateDefaults();
      setMode('create');
    } else if (initialMode === 'edit') {
      const festToEdit =
        (editingFestivalId
          ? state.festivals.find((f) => f.id === editingFestivalId)
          : undefined) ?? activeFestival;
      loadEditDefaults(festToEdit);
      setMode('edit');
    } else {
      setMode('list');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, initialMode, editingFestivalId]);

  useEffect(() => {
    if (!resetArmed) return;
    const t = setTimeout(() => setResetArmed(false), 3500);
    return () => clearTimeout(t);
  }, [resetArmed]);

  const openCreate = () => {
    loadCreateDefaults();
    setMode('create');
  };

  const openEdit = (fest: Festival) => {
    loadEditDefaults(fest);
    setMode('edit');
  };

  const applyStartOffset = (daysFromNow: number) => {
    const start = addDaysToISO(daysFromNow);
    setDate(start);
    if (!isValidISODate(endDate) || isEndBeforeStart(start, endDate)) {
      setEndDate(start);
    }
    setError('');
  };

  const applyDurationDays = (days: number) => {
    const base = isValidISODate(date) ? date : addDaysToISO(14);
    setDate(base);
    setEndDate(addDaysFromISO(base, Math.max(0, days - 1)));
    setError('');
  };

  const handleSave = () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Please enter a festival name.');
      return;
    }
    if (!isValidISODate(date)) {
      setError('Start date must use YYYY-MM-DD (e.g. 2027-01-15).');
      return;
    }
    if (endDate.trim() && !isValidISODate(endDate)) {
      setError('End date must use YYYY-MM-DD (e.g. 2027-01-16).');
      return;
    }
    const finalEndDate = endDate.trim() ? endDate.trim() : date.trim();
    if (isEndBeforeStart(date.trim(), finalEndDate)) {
      setError('End date cannot be earlier than the start date.');
      return;
    }

    const parsedBudget = Math.max(0, Number(budgetLimit) || 0);
    const parsedTeam = Math.max(
      1,
      Math.min(200, Math.round(Number(teamSize) || 1))
    );

    const payload = {
      name: trimmedName,
      category,
      campus: campus.trim() || 'Campus Grounds',
      tagline: tagline.trim() || 'Student Festival',
      description: description.trim() || undefined,
      date: date.trim(),
      endDate: finalEndDate,
      budgetLimit: parsedBudget,
      currency,
      teamSize: parsedTeam,
      accentColor,
    };

    if (mode === 'create') {
      addFestival(payload, includeStarterTasks ? STARTER_TASKS : undefined);
      onSaved?.(`Created "${payload.name}"`);
      onClose();
    } else {
      updateFestival({ ...payload, id: targetEditId });
      onSaved?.(`Updated "${payload.name}"`);
      if (initialMode === 'edit') {
        onClose();
      } else {
        setMode('list');
      }
    }
  };

  const handleReset = () => {
    if (!resetArmed) {
      setResetArmed(true);
      return;
    }
    resetDemoData();
    setResetArmed(false);
    onClose();
  };

  const title =
    mode === 'list'
      ? 'Your Festivals'
      : mode === 'create'
      ? 'Plan a New Festival'
      : 'Edit Festival Plan';

  const subtitle =
    mode === 'list'
      ? 'Switch festivals, edit details, or start a new plan'
      : 'Add name, category, description, and dates';

  const previewDate = isValidISODate(date)
    ? formatDateRange(
        date,
        isValidISODate(endDate) && !isEndBeforeStart(date, endDate)
          ? endDate
          : date
      )
    : 'Pick dates';

  return (
    <ModalSheet visible={visible} title={title} subtitle={subtitle} onClose={onClose}>
      {mode === 'list' ? (
        <>
          <SearchBar
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search by name or category..."
          />
          <View style={styles.listWrap}>
            {state.festivals
              .filter((fest) => {
                const q = searchQuery.trim().toLowerCase();
                if (!q) return true;
                return `${fest.name} ${fest.category} ${fest.campus}`
                  .toLowerCase()
                  .includes(q);
              })
              .map((fest) => {
                const isActive = fest.id === activeFestival.id;
                return (
                  <TouchableOpacity
                    key={fest.id}
                    activeOpacity={0.82}
                    onPress={() => {
                      setActiveFestival(fest.id);
                      onClose();
                    }}
                    style={[
                      styles.festRow,
                      {
                        backgroundColor: isActive
                          ? `${fest.accentColor}14`
                          : colors.surfaceAlt,
                        borderColor: isActive ? fest.accentColor : colors.border,
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.festDot,
                        { backgroundColor: fest.accentColor },
                      ]}
                    >
                      <Ionicons name="sparkles" size={16} color="#FFFFFF" />
                    </View>
                    <View style={styles.festInfo}>
                      <View style={styles.festNameRow}>
                        <Text
                          style={[styles.festName, { color: colors.text }]}
                          numberOfLines={1}
                        >
                          {fest.name}
                        </Text>
                        <View
                          style={[
                            styles.catChip,
                            {
                              backgroundColor:
                                state.themeMode === 'dark'
                                  ? FESTIVAL_CATEGORY_META[fest.category].bgDark
                                  : FESTIVAL_CATEGORY_META[fest.category].bgLight,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.catChipText,
                              {
                                color:
                                  FESTIVAL_CATEGORY_META[fest.category].color,
                              },
                            ]}
                          >
                            {fest.category}
                          </Text>
                        </View>
                      </View>
                      <Text
                        style={[styles.festMeta, { color: colors.textMuted }]}
                        numberOfLines={1}
                      >
                        {formatShortDate(fest.date)} • {fest.campus}
                      </Text>
                    </View>
                    <View style={styles.rowActions}>
                      <TouchableOpacity
                        onPress={() => openEdit(fest)}
                        style={[
                          styles.editPill,
                          {
                            backgroundColor: colors.surface,
                            borderColor: colors.border,
                          },
                        ]}
                        accessibilityLabel={`Edit ${fest.name}`}
                      >
                        <Ionicons
                          name="create-outline"
                          size={15}
                          color={colors.text}
                        />
                      </TouchableOpacity>
                      {state.festivals.length > 1 && onRequestDelete && (
                        <TouchableOpacity
                          onPress={() => {
                            onClose();
                            onRequestDelete(fest);
                          }}
                          style={[
                            styles.editPill,
                            {
                              backgroundColor: colors.dangerSoft,
                              borderColor: colors.dangerSoft,
                            },
                          ]}
                          accessibilityLabel={`Delete ${fest.name}`}
                        >
                          <Ionicons
                            name="trash-outline"
                            size={15}
                            color={colors.danger}
                          />
                        </TouchableOpacity>
                      )}
                    </View>
                  </TouchableOpacity>
                );
              })}
          </View>

          <TouchableOpacity
            onPress={openCreate}
            activeOpacity={0.85}
            style={[
              styles.primaryBtn,
              { backgroundColor: activeFestival.accentColor || colors.primary },
            ]}
          >
            <Ionicons name="add-circle-outline" size={18} color="#FFFFFF" />
            <Text style={styles.primaryBtnText}>New Festival Plan</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleReset}
            activeOpacity={0.8}
            style={[
              styles.secondaryBtn,
              {
                backgroundColor: resetArmed
                  ? colors.warningSoft
                  : colors.surfaceAlt,
                borderColor: resetArmed ? colors.warning : colors.border,
              },
            ]}
          >
            <Ionicons
              name="refresh-outline"
              size={16}
              color={resetArmed ? colors.warning : colors.textMuted}
            />
            <Text
              style={[
                styles.secondaryBtnText,
                { color: resetArmed ? colors.warning : colors.textMuted },
              ]}
            >
              {resetArmed
                ? 'Tap again to restore sample fests'
                : 'Reset Demo Data'}
            </Text>
          </TouchableOpacity>
        </>
      ) : (
        <>
          {/* Live Cover Preview */}
          <View style={styles.previewWrap}>
            <Image
              source={getFestivalCoverImage(category)}
              style={styles.previewImg}
              resizeMode="cover"
            />
            <View
              style={[
                styles.previewOverlay,
                { backgroundColor: `${accentColor}A8` },
              ]}
            />
            <View style={styles.previewContent}>
              <View style={styles.previewPill}>
                <Text style={styles.previewPillText}>{category}</Text>
              </View>
              <Text style={styles.previewTitle} numberOfLines={1}>
                {name.trim() || 'Your Festival Name'}
              </Text>
              <Text style={styles.previewMeta} numberOfLines={1}>
                {previewDate} • {campus.trim() || 'Campus Grounds'}
              </Text>
            </View>
          </View>

          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.textMuted }]}>
              Festival Name *
            </Text>
            <TextInput
              value={name}
              onChangeText={(v) => {
                setName(v);
                setError('');
              }}
              placeholder="e.g. Spring Spark 2027"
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
              Festival Category
            </Text>
            <View style={styles.catGrid}>
              {FESTIVAL_CATEGORIES.map((cat) => {
                const selected = cat === category;
                const meta = FESTIVAL_CATEGORY_META[cat];
                return (
                  <TouchableOpacity
                    key={cat}
                    onPress={() => {
                      setCategory(cat);
                      setAccentColor(meta.color);
                    }}
                    activeOpacity={0.82}
                    style={[
                      styles.catOption,
                      {
                        backgroundColor: selected
                          ? meta.color
                          : colors.surfaceAlt,
                        borderColor: selected ? meta.color : colors.border,
                      },
                    ]}
                  >
                    <Ionicons
                      name={
                        meta.icon as React.ComponentProps<typeof Ionicons>['name']
                      }
                      size={13}
                      color={selected ? '#FFFFFF' : meta.color}
                    />
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: '700',
                        color: selected ? '#FFFFFF' : colors.textMuted,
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
              Campus / Venue
            </Text>
            <TextInput
              value={campus}
              onChangeText={setCampus}
              placeholder="e.g. Main Auditorium"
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
              Short Tagline
            </Text>
            <TextInput
              value={tagline}
              onChangeText={setTagline}
              placeholder="e.g. Annual Cultural & Tech Fest"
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
              Festival Details & Description
            </Text>
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Describe activities, highlights, theme, or goals..."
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

          {/* Quick Date Presets */}
          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.textMuted }]}>
              Quick Date & Duration Presets
            </Text>
            <View style={styles.presetRow}>
              {[
                { label: '+7d', fn: () => applyStartOffset(7) },
                { label: '+14d', fn: () => applyStartOffset(14) },
                { label: '+30d', fn: () => applyStartOffset(30) },
                { label: '1 day', fn: () => applyDurationDays(1) },
                { label: '2 days', fn: () => applyDurationDays(2) },
                { label: '3 days', fn: () => applyDurationDays(3) },
              ].map((p) => (
                <TouchableOpacity
                  key={p.label}
                  onPress={p.fn}
                  style={[
                    styles.presetChip,
                    {
                      backgroundColor: colors.surfaceAlt,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Text style={[styles.presetText, { color: colors.textMuted }]}>
                    {p.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.twoCol}>
            <View style={[styles.field, styles.half]}>
              <Text style={[styles.label, { color: colors.textMuted }]}>
                Start Date (YYYY-MM-DD)
              </Text>
              <TextInput
                value={date}
                onChangeText={(v) => {
                  setDate(v);
                  setError('');
                }}
                placeholder="2027-01-20"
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
                End Date (YYYY-MM-DD)
              </Text>
              <TextInput
                value={endDate}
                onChangeText={(v) => {
                  setEndDate(v);
                  setError('');
                }}
                placeholder="2027-01-21"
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

          <View style={styles.twoCol}>
            <View style={[styles.field, styles.half]}>
              <Text style={[styles.label, { color: colors.textMuted }]}>
                Team Members
              </Text>
              <TextInput
                value={teamSize}
                onChangeText={setTeamSize}
                keyboardType="numeric"
                placeholder="6"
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
                Budget Limit
              </Text>
              <TextInput
                value={budgetLimit}
                onChangeText={setBudgetLimit}
                keyboardType="numeric"
                placeholder="15000"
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
              Currency
            </Text>
            <View style={styles.optionRow}>
              {CURRENCY_OPTIONS.map((sym) => {
                const selected = sym === currency;
                return (
                  <TouchableOpacity
                    key={sym}
                    onPress={() => setCurrency(sym)}
                    style={[
                      styles.currencyPill,
                      {
                        backgroundColor: selected
                          ? accentColor
                          : colors.surfaceAlt,
                        borderColor: selected ? accentColor : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: selected ? '#FFFFFF' : colors.text,
                        fontWeight: '700',
                      }}
                    >
                      {sym}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.textMuted }]}>
              Theme Color
            </Text>
            <View style={styles.swatchRow}>
              {ACCENT_OPTIONS.map((hex) => {
                const selected = hex === accentColor;
                return (
                  <TouchableOpacity
                    key={hex}
                    onPress={() => setAccentColor(hex)}
                    style={[
                      styles.swatch,
                      { backgroundColor: hex },
                      selected && styles.swatchSelected,
                    ]}
                  >
                    {selected && (
                      <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {mode === 'create' && (
            <TouchableOpacity
              activeOpacity={0.82}
              onPress={() => setIncludeStarterTasks((v) => !v)}
              style={[
                styles.starterToggle,
                {
                  backgroundColor: includeStarterTasks
                    ? colors.successSoft
                    : colors.surfaceAlt,
                  borderColor: includeStarterTasks
                    ? colors.success
                    : colors.border,
                },
              ]}
            >
              <Ionicons
                name={
                  includeStarterTasks ? 'checkbox' : 'square-outline'
                }
                size={20}
                color={
                  includeStarterTasks ? colors.success : colors.textSoft
                }
              />
              <View style={styles.starterTextWrap}>
                <Text style={[styles.starterTitle, { color: colors.text }]}>
                  Include 4 starter planning tasks
                </Text>
                <Text style={[styles.starterSub, { color: colors.textMuted }]}>
                  Venue, poster, volunteers & budget checklist
                </Text>
              </View>
            </TouchableOpacity>
          )}

          {error ? (
            <Text style={[styles.errorText, { color: colors.danger }]}>
              {error}
            </Text>
          ) : null}

          <View style={styles.actions}>
            <TouchableOpacity
              onPress={() =>
                initialMode === 'list' ? setMode('list') : onClose()
              }
              style={[
                styles.cancelBtn,
                { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.cancelText, { color: colors.textMuted }]}>
                {initialMode === 'list' ? 'Back' : 'Cancel'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleSave}
              style={[styles.saveBtn, { backgroundColor: accentColor }]}
            >
              <Text style={styles.primaryBtnText}>
                {mode === 'create' ? 'Create Festival Plan' : 'Save Changes'}
              </Text>
            </TouchableOpacity>
          </View>

          {mode === 'edit' && state.festivals.length > 1 && (
            <ConfirmDeleteButton
              label="Delete this festival"
              confirmLabel="Tap again to delete festival"
              onConfirm={() => {
                deleteFestival(targetEditId);
                onSaved?.('Festival deleted');
                if (initialMode === 'edit') {
                  onClose();
                } else {
                  setMode('list');
                }
              }}
            />
          )}
        </>
      )}
    </ModalSheet>
  );
};

const styles = StyleSheet.create({
  listWrap: {
    gap: 10,
  },
  festRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 16,
    borderWidth: 1.5,
    gap: 12,
  },
  festDot: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  festInfo: {
    flex: 1,
  },
  festNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  festName: {
    fontSize: 15,
    fontWeight: '700',
    flexShrink: 1,
  },
  catChip: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
  },
  catChipText: {
    fontSize: 10,
    fontWeight: '700',
  },
  previewWrap: {
    height: 112,
    borderRadius: 18,
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'flex-end',
  },
  previewImg: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  previewOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  previewContent: {
    padding: 13,
    gap: 3,
  },
  previewPill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.22)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  previewPillText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  previewTitle: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '900',
  },
  previewMeta: {
    color: 'rgba(255,255,255,0.92)',
    fontSize: 11,
    fontWeight: '600',
  },
  catGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  catOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  presetRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  presetChip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  presetText: {
    fontSize: 11,
    fontWeight: '700',
  },
  starterToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  starterTextWrap: {
    flex: 1,
    gap: 1,
  },
  starterTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  starterSub: {
    fontSize: 11,
  },
  festMeta: {
    fontSize: 12,
    marginTop: 2,
  },
  editPill: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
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
  optionRow: {
    flexDirection: 'row',
    gap: 6,
    flex: 1,
    alignItems: 'center',
  },
  currencyPill: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchRow: {
    flexDirection: 'row',
    gap: 10,
  },
  swatch: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchSelected: {
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  errorText: {
    fontSize: 12,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  cancelBtn: {
    paddingHorizontal: 20,
    paddingVertical: 13,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: {
    fontSize: 14,
    fontWeight: '700',
  },
  saveBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 14,
    marginTop: 4,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 14,
    borderWidth: 1,
  },
  secondaryBtnText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
