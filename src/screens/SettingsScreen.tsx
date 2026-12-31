import React, { useState } from 'react';
import {
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../auth/AuthContext';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { usePlaniva } from '../store';

interface SettingsScreenProps {
  onBack: () => void;
  onOpenProfile: () => void;
  onNotify: (message: string) => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  onBack,
  onOpenProfile,
  onNotify,
}) => {
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const {
    state,
    colors,
    activeFestival,
    toggleTheme,
    updateSettings,
    clearReadAlerts,
    resetDemoData,
  } = usePlaniva();
  const accent = activeFestival.accentColor || colors.primary;

  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);

  const settings = state.settings;

  const handleConfirmLogout = async () => {
    setLogoutDialogOpen(false);
    await logout();
    onBack();
  };

  const handleConfirmReset = () => {
    setResetDialogOpen(false);
    resetDemoData();
    onNotify('Demo festival data restored');
  };

  return (
    <View style={[styles.outer, { backgroundColor: colors.background }]}>
      <View style={styles.shell}>
        {/* Header Bar */}
        <View
          style={[
            styles.header,
            { paddingTop: Math.max(insets.top + 8, 16) },
          ]}
        >
          <TouchableOpacity
            onPress={onBack}
            activeOpacity={0.82}
            style={[
              styles.backBtn,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
            accessibilityLabel="Back"
          >
            <Ionicons name="arrow-back" size={19} color={colors.text} />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={[styles.headerTitle, { color: colors.text }]}>
              Settings
            </Text>
            <Text style={[styles.headerSub, { color: colors.textSoft }]}>
              Privacy, notifications & account
            </Text>
          </View>
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.content,
            { paddingBottom: Math.max(insets.bottom + 24, 34) },
          ]}
        >
          {/* Appearance Section */}
          <Text style={[styles.groupLabel, { color: colors.textSoft }]}>
            APPEARANCE
          </Text>
          <View
            style={[
              styles.groupCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <SettingToggleRow
              icon="moon-outline"
              title="Dark Mode"
              subtitle="Use low-glare dark colors across Planiva"
              value={state.themeMode === 'dark'}
              onValueChange={toggleTheme}
              accent={accent}
              colors={colors}
            />
          </View>

          {/* Notification Settings */}
          <Text style={[styles.groupLabel, { color: colors.textSoft }]}>
            NOTIFICATIONS & REMINDERS
          </Text>
          <View
            style={[
              styles.groupCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <SettingToggleRow
              icon="checkbox-outline"
              title="Task Deadline Alerts"
              subtitle="Notify about overdue & upcoming tasks (next 7 days)"
              value={settings.taskAlertsEnabled}
              onValueChange={(v) => updateSettings({ taskAlertsEnabled: v })}
              accent={accent}
              colors={colors}
            />
            <View
              style={[styles.divider, { backgroundColor: colors.border }]}
            />
            <SettingToggleRow
              icon="flag-outline"
              title="Milestone Reminders"
              subtitle="Alert before incomplete festival milestones"
              value={settings.milestoneAlertsEnabled}
              onValueChange={(v) =>
                updateSettings({ milestoneAlertsEnabled: v })
              }
              accent={accent}
              colors={colors}
            />
            <View
              style={[styles.divider, { backgroundColor: colors.border }]}
            />
            <SettingToggleRow
              icon="sparkles-outline"
              title="Festival Countdown Alerts"
              subtitle="Highlight festivals starting within 14 days"
              value={settings.festivalAlertsEnabled}
              onValueChange={(v) =>
                updateSettings({ festivalAlertsEnabled: v })
              }
              accent={accent}
              colors={colors}
            />
            <View
              style={[styles.divider, { backgroundColor: colors.border }]}
            />
            <SettingToggleRow
              icon="chatbubble-ellipses-outline"
              title="Action Toast Feedback"
              subtitle="Show confirmation banners when saving or deleting"
              value={settings.toastFeedbackEnabled}
              onValueChange={(v) =>
                updateSettings({ toastFeedbackEnabled: v })
              }
              accent={accent}
              colors={colors}
            />
          </View>

          {/* Privacy Settings */}
          <Text style={[styles.groupLabel, { color: colors.textSoft }]}>
            PRIVACY & SECURITY
          </Text>
          <View
            style={[
              styles.groupCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <SettingToggleRow
              icon="person-outline"
              title="Show Name in Greetings"
              subtitle="Display your first name on Home & Dashboard banners"
              value={settings.showNameInGreetings}
              onValueChange={(v) => updateSettings({ showNameInGreetings: v })}
              accent={accent}
              colors={colors}
            />
            <View
              style={[styles.divider, { backgroundColor: colors.border }]}
            />
            <SettingToggleRow
              icon="eye-off-outline"
              title="Mask Email on Profile Card"
              subtitle="Hide part of your email address on the Profile banner"
              value={settings.hideEmailOnCards}
              onValueChange={(v) => updateSettings({ hideEmailOnCards: v })}
              accent={accent}
              colors={colors}
            />
            <View
              style={[styles.divider, { backgroundColor: colors.border }]}
            />
            <View style={styles.infoRow}>
              <View
                style={[
                  styles.iconCircle,
                  { backgroundColor: colors.successSoft },
                ]}
              >
                <Ionicons
                  name="shield-checkmark-outline"
                  size={18}
                  color={colors.success}
                />
              </View>
              <View style={styles.rowText}>
                <Text style={[styles.rowTitle, { color: colors.text }]}>
                  Local-Only Data Storage
                </Text>
                <Text style={[styles.rowSub, { color: colors.textMuted }]}>
                  {Platform.OS === 'web'
                    ? 'Passwords are salted & SHA-256 hashed locally. Zero tracking or cloud uploads.'
                    : 'Credentials use Expo SecureStore with salted SHA-256 hashing. No data leaves your device.'}
                </Text>
              </View>
            </View>
          </View>

          {/* Data Controls */}
          <Text style={[styles.groupLabel, { color: colors.textSoft }]}>
            DATA & HISTORY
          </Text>
          <View
            style={[
              styles.groupCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <TouchableOpacity
              activeOpacity={0.82}
              onPress={() => {
                clearReadAlerts();
                onNotify('Cleared read alert history');
              }}
              style={styles.actionRow}
            >
              <View
                style={[
                  styles.iconCircle,
                  { backgroundColor: colors.surfaceAlt },
                ]}
              >
                <Ionicons
                  name="notifications-off-outline"
                  size={18}
                  color={colors.textMuted}
                />
              </View>
              <View style={styles.rowText}>
                <Text style={[styles.rowTitle, { color: colors.text }]}>
                  Clear Read Alert History
                </Text>
                <Text style={[styles.rowSub, { color: colors.textSoft }]}>
                  {state.readAlertIds.length} dismissed alerts recorded
                </Text>
              </View>
              <Ionicons
                name="chevron-forward"
                size={18}
                color={colors.textSoft}
              />
            </TouchableOpacity>
            <View
              style={[styles.divider, { backgroundColor: colors.border }]}
            />
            <TouchableOpacity
              activeOpacity={0.82}
              onPress={() => setResetDialogOpen(true)}
              style={styles.actionRow}
            >
              <View
                style={[
                  styles.iconCircle,
                  { backgroundColor: colors.warningSoft },
                ]}
              >
                <Ionicons
                  name="refresh-outline"
                  size={18}
                  color={colors.warning}
                />
              </View>
              <View style={styles.rowText}>
                <Text style={[styles.rowTitle, { color: colors.text }]}>
                  Reset Demo Data
                </Text>
                <Text style={[styles.rowSub, { color: colors.textSoft }]}>
                  Restore default campus festivals, events & tasks
                </Text>
              </View>
              <Ionicons
                name="chevron-forward"
                size={18}
                color={colors.textSoft}
              />
            </TouchableOpacity>
          </View>

          {/* Account & Logout */}
          <Text style={[styles.groupLabel, { color: colors.textSoft }]}>
            ACCOUNT
          </Text>
          <View
            style={[
              styles.groupCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <TouchableOpacity
              activeOpacity={0.82}
              onPress={onOpenProfile}
              style={styles.actionRow}
            >
              <View style={[styles.iconCircle, { backgroundColor: `${accent}1A` }]}>
                <Ionicons name="person-circle-outline" size={19} color={accent} />
              </View>
              <View style={styles.rowText}>
                <Text style={[styles.rowTitle, { color: colors.text }]}>
                  Edit Personal Profile
                </Text>
                <Text style={[styles.rowSub, { color: colors.textSoft }]}>
                  {user?.name ?? 'Student Account'}
                </Text>
              </View>
              <Ionicons
                name="chevron-forward"
                size={18}
                color={colors.textSoft}
              />
            </TouchableOpacity>
            <View
              style={[styles.divider, { backgroundColor: colors.border }]}
            />
            <TouchableOpacity
              activeOpacity={0.82}
              onPress={() => setLogoutDialogOpen(true)}
              style={styles.actionRow}
            >
              <View
                style={[
                  styles.iconCircle,
                  { backgroundColor: colors.dangerSoft },
                ]}
              >
                <Ionicons
                  name="log-out-outline"
                  size={18}
                  color={colors.danger}
                />
              </View>
              <View style={styles.rowText}>
                <Text style={[styles.rowTitle, { color: colors.danger }]}>
                  Log Out
                </Text>
                <Text style={[styles.rowSub, { color: colors.textSoft }]}>
                  Sign out safely from this device
                </Text>
              </View>
              <Ionicons
                name="chevron-forward"
                size={18}
                color={colors.danger}
              />
            </TouchableOpacity>
          </View>

          <Text style={[styles.versionText, { color: colors.textSoft }]}>
            Planiva v1.0.0 • Student Festival Planner • Built with React Native
            & Expo
          </Text>
        </ScrollView>
      </View>

      <ConfirmDialog
        visible={logoutDialogOpen}
        title="Log out of Planiva?"
        message="You can sign back in anytime using your registered email and password. Your festival plans remain saved locally."
        confirmLabel="Log Out"
        onConfirm={handleConfirmLogout}
        onCancel={() => setLogoutDialogOpen(false)}
      />

      <ConfirmDialog
        visible={resetDialogOpen}
        title="Reset Demo Data?"
        message="This will restore the default sample festivals, events, tasks, milestones, and expenses. Your account login will stay intact."
        confirmLabel="Reset Data"
        onConfirm={handleConfirmReset}
        onCancel={() => setResetDialogOpen(false)}
      />
    </View>
  );
};

interface SettingToggleRowProps {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  title: string;
  subtitle: string;
  value: boolean;
  onValueChange: (val: boolean) => void;
  accent: string;
  colors: ReturnType<typeof usePlaniva>['colors'];
}

const SettingToggleRow: React.FC<SettingToggleRowProps> = ({
  icon,
  title,
  subtitle,
  value,
  onValueChange,
  accent,
  colors,
}) => (
  <View style={styles.actionRow}>
    <View style={[styles.iconCircle, { backgroundColor: colors.surfaceAlt }]}>
      <Ionicons name={icon} size={18} color={accent} />
    </View>
    <View style={styles.rowText}>
      <Text style={[styles.rowTitle, { color: colors.text }]}>{title}</Text>
      <Text style={[styles.rowSub, { color: colors.textSoft }]}>{subtitle}</Text>
    </View>
    <Switch
      value={value}
      onValueChange={onValueChange}
      trackColor={{ false: colors.border, true: accent }}
      thumbColor="#FFFFFF"
    />
  </View>
);

const styles = StyleSheet.create({
  outer: { flex: 1, alignItems: 'center' },
  shell: { flex: 1, width: '100%', maxWidth: 540 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingBottom: 10,
    gap: 10,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerSpacer: { width: 38 },
  headerCenter: { flex: 1 },
  headerTitle: { fontSize: 20, fontWeight: '800' },
  headerSub: { fontSize: 11 },
  content: {
    paddingHorizontal: 18,
    paddingTop: 4,
    gap: 10,
  },
  groupLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.7,
    marginTop: 8,
    paddingHorizontal: 4,
  },
  groupCard: {
    borderWidth: 1,
    borderRadius: 20,
    overflow: 'hidden',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 13,
    gap: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 13,
    gap: 12,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  rowSub: {
    fontSize: 11,
    lineHeight: 16,
  },
  divider: {
    height: 1,
    marginLeft: 62,
  },
  versionText: {
    fontSize: 11,
    textAlign: 'center',
    marginTop: 14,
    lineHeight: 16,
  },
});
