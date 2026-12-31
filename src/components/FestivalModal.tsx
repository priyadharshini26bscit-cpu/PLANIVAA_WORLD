import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { usePlaniva } from '../store';
import { FESTIVAL_CATEGORY_META } from '../theme';
import {
  ACCENT_OPTIONS,
  CURRENCY_OPTIONS,
  FESTIVAL_CATEGORIES,
  Festival,
  FestivalCategory,
} from '../types';
import { addDaysToISO, formatShortDate, isValidISODate } from '../utils';
import { ConfirmDeleteButton } from './ConfirmDeleteButton';
import { ModalSheet } from './ModalSheet';
import { SearchBar } from './SearchBar';

interface FestivalModalProps {
  visible: boolean;
  onClose: () => void;
}

type ModalMode = 'list' | 'create' | 'edit';

export const FestivalModal: React.FC<FestivalModalProps> = ({
  visible,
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
  const [error, setError] = useState('');
  const [resetArmed, setResetArmed] = useState(false);

  useEffect(() => {
    if (visible) {
      setMode('list');
      setSearchQuery('');
      setError('');
      setResetArmed(false);
    }
  }, [visible]);

  useEffect(() => {
    if (!resetArmed) return;
    const t = setTimeout(() => setResetArmed(false), 3500);
    return () => clearTimeout(t);
  }, [resetArmed]);

  const openCreate = () => {
    setName('');
    setCategory('Cultural');
    setCampus('');
    setTagline('Student Festival');
    setDescription('');
    const nextDate = addDaysToISO(21);
    setDate(nextDate);
    setEndDate(nextDate);
    setBudgetLimit('15000');
    setTeamSize('6');
    setCurrency(activeFestival.currency || '₹');
    setAccentColor(ACCENT_OPTIONS[1]);
    setError('');
    setMode('create');
  };

  const openEdit = (fest: Festival) => {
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
    setMode('edit');
  };

  const handleSave = () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Please enter a festival name.');
      return;
    }
    if (!isValidISODate(date)) {
      setError('Use date format YYYY-MM-DD (e.g. 2027-01-15).');
      return;
    }
    const parsedBudget = Math.max(0, Number(budgetLimit) || 0);
    const parsedTeam = Math.max(1, Math.min(200, Math.round(Number(teamSize) || 1)));

    const finalEndDate = isValidISODate(endDate) ? endDate.trim() : date.trim();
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
      addFestival(payload);
      onClose();
    } else {
      updateFestival({ ...payload, id: activeFestival.id });
      setMode('list');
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
      ? 'Create Festival'
      : 'Edit Festival';

  const subtitle =
    mode === 'list'
      ? 'Switch festivals, edit details, or start a new one'
      : 'Keep details simple — you can update anytime';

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
                  {isActive && (
                    <TouchableOpacity
                      onPress={() => openEdit(fest)}
                      style={[
                        styles.editPill,
                        { backgroundColor: colors.surface, borderColor: colors.border },
                      ]}
                      accessibilityLabel="Edit active festival"
                    >
                      <Ionicons
                        name="create-outline"
                        size={15}
                        color={colors.text}
                      />
                    </TouchableOpacity>
                  )}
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
            <Text style={styles.primaryBtnText}>New Festival</Text>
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
              {resetArmed ? 'Tap again to restore sample fests' : 'Reset Demo Data'}
            </Text>
          </TouchableOpacity>
        </>
      ) : (
        <>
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
              Description
            </Text>
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Describe what makes this festival special..."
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

          {error ? (
            <Text style={[styles.errorText, { color: colors.danger }]}>
              {error}
            </Text>
          ) : null}

          <View style={styles.actions}>
            <TouchableOpacity
              onPress={() => setMode('list')}
              style={[
                styles.cancelBtn,
                { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.cancelText, { color: colors.textMuted }]}>
                Back
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleSave}
              style={[
                styles.saveBtn,
                { backgroundColor: accentColor },
              ]}
            >
              <Text style={styles.primaryBtnText}>
                {mode === 'create' ? 'Create Fest' : 'Save Changes'}
              </Text>
            </TouchableOpacity>
          </View>

          {mode === 'edit' && state.festivals.length > 1 && (
            <ConfirmDeleteButton
              label="Delete this festival"
              confirmLabel="Tap again to delete festival"
              onConfirm={() => {
                deleteFestival(activeFestival.id);
                setMode('list');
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
