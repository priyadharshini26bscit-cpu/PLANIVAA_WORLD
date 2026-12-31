import React from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { usePlaniva } from '../store';
import { TabKey } from '../types';

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

interface TabConfig {
  key: TabKey;
  label: string;
  icon: IoniconName;
  activeIcon: IoniconName;
}

const TABS: TabConfig[] = [
  { key: 'home', label: 'Home', icon: 'home-outline', activeIcon: 'home' },
  {
    key: 'dashboard',
    label: 'Dashboard',
    icon: 'grid-outline',
    activeIcon: 'grid',
  },
  {
    key: 'schedule',
    label: 'Schedule',
    icon: 'calendar-outline',
    activeIcon: 'calendar',
  },
  {
    key: 'tasks',
    label: 'Tasks',
    icon: 'checkbox-outline',
    activeIcon: 'checkbox',
  },
  {
    key: 'budget',
    label: 'Budget',
    icon: 'wallet-outline',
    activeIcon: 'wallet',
  },
];

interface BottomTabsProps {
  activeTab: TabKey;
  onSelect: (tab: TabKey) => void;
}

export const BottomTabs: React.FC<BottomTabsProps> = ({
  activeTab,
  onSelect,
}) => {
  const insets = useSafeAreaInsets();
  const { colors, activeFestival, pendingTasksCount } = usePlaniva();
  const accent = activeFestival.accentColor || colors.primary;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.tabBarBg,
          borderTopColor: colors.border,
          paddingBottom: Math.max(insets.bottom, Platform.OS === 'ios' ? 12 : 8),
        },
      ]}
    >
      {TABS.map((tab) => {
        const isActive = tab.key === activeTab;
        const showBadge = tab.key === 'tasks' && pendingTasksCount > 0;
        return (
          <TouchableOpacity
            key={tab.key}
            style={styles.tab}
            activeOpacity={0.75}
            onPress={() => onSelect(tab.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={tab.label}
          >
            <View
              style={[
                styles.iconWrap,
                isActive && { backgroundColor: `${accent}1A` },
              ]}
            >
              <Ionicons
                name={isActive ? tab.activeIcon : tab.icon}
                size={21}
                color={isActive ? accent : colors.textSoft}
              />
              {showBadge && (
                <View style={[styles.badge, { backgroundColor: colors.danger }]}>
                  <Text style={styles.badgeText}>
                    {pendingTasksCount > 9 ? '9+' : pendingTasksCount}
                  </Text>
                </View>
              )}
            </View>
            <Text
              style={[
                styles.label,
                {
                  color: isActive ? accent : colors.textSoft,
                  fontWeight: isActive ? '700' : '500',
                },
              ]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingTop: 8,
    paddingHorizontal: 8,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  iconWrap: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 16,
    position: 'relative',
  },
  label: {
    fontSize: 10,
    letterSpacing: 0.1,
  },
  badge: {
    position: 'absolute',
    top: -1,
    right: 2,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    paddingHorizontal: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
  },
});
