import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
} from 'react-native';
import { usePlaniva } from '../store';

interface FilterChipsProps<T extends string> {
  options: readonly T[];
  selected: T;
  onSelect: (value: T) => void;
  getLabel?: (value: T) => string;
}

export function FilterChips<T extends string>({
  options,
  selected,
  onSelect,
  getLabel,
}: FilterChipsProps<T>) {
  const { colors, activeFestival } = usePlaniva();
  const accent = activeFestival.accentColor || colors.primary;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {options.map((opt) => {
        const isActive = opt === selected;
        return (
          <TouchableOpacity
            key={opt}
            activeOpacity={0.8}
            onPress={() => onSelect(opt)}
            style={[
              styles.chip,
              {
                backgroundColor: isActive ? accent : colors.surface,
                borderColor: isActive ? accent : colors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.label,
                {
                  color: isActive ? '#FFFFFF' : colors.textMuted,
                  fontWeight: isActive ? '700' : '600',
                },
              ]}
            >
              {getLabel ? getLabel(opt) : opt}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: 8,
    paddingVertical: 2,
    paddingRight: 16,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  label: {
    fontSize: 13,
  },
});
