import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../auth/AuthContext';
import { usePlaniva } from '../store';

interface ProfileScreenProps {
  onBack: () => void;
  onOpenSettings: () => void;
  onSaved: (message: string) => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  onBack,
  onOpenSettings,
  onSaved,
}) => {
  const insets = useSafeAreaInsets();
  const { user, updateProfile, logout } = useAuth();
  const { state, colors, activeFestival, favoriteFestivals, toggleTheme } =
    usePlaniva();
  const accent = activeFestival.accentColor || colors.primary;
  const heroBg = state.themeMode === 'dark' ? '#251F4E' : '#1E1B4B';

  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [college, setCollege] = useState(user?.college ?? '');
  const [role, setRole] = useState(user?.role ?? '');
  const [bio, setBio] = useState(user?.bio ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    setName(user.name);
    setEmail(user.email);
    setCollege(user.college ?? '');
    setRole(user.role ?? '');
    setBio(user.bio ?? '');
  }, [user]);

  if (!user) return null;

  const initials = (name.trim() || user.name)
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  const completedTasks = state.tasks.filter((t) => t.done).length;

  const handleSave = async () => {
    if (saving) return;
    setError('');
    setSaving(true);
    try {
      const result = await updateProfile({
        name,
        email,
        college,
        role,
        bio,
      });
      if (!result.ok) {
        setError(result.error ?? 'Could not save profile.');
      } else {
        onSaved('Profile updated successfully');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    await logout();
    onBack();
  };

  return (
    <View style={[styles.outer, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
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
                My Profile
              </Text>
              <Text style={[styles.headerSub, { color: colors.textSoft }]}>
                Manage your personal details
              </Text>
            </View>
            <TouchableOpacity
              onPress={onOpenSettings}
              activeOpacity={0.82}
              style={[
                styles.backBtn,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
              accessibilityLabel="Open application settings"
            >
              <Ionicons name="settings-outline" size={18} color={colors.text} />
            </TouchableOpacity>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={[
              styles.content,
              { paddingBottom: Math.max(insets.bottom + 24, 34) },
            ]}
          >
            {/* Hero Profile Banner */}
            <View style={[styles.heroCard, { backgroundColor: heroBg }]}>
              <View style={[styles.heroOrb, { backgroundColor: `${accent}48` }]} />
              <View style={[styles.avatar, { backgroundColor: accent }]}>
                <Text style={styles.avatarText}>{initials || 'S'}</Text>
              </View>
              <Text style={styles.heroName} numberOfLines={1}>
                {name.trim() || user.name}
              </Text>
              <Text style={styles.heroEmail} numberOfLines={1}>
                {state.settings.hideEmailOnCards
                  ? (() => {
                      const raw = email.trim() || user.email;
                      const [local, domain] = raw.split('@');
                      if (!domain) return raw;
                      return `${local.slice(0, 2)}••••@${domain}`;
                    })()
                  : email.trim() || user.email}
              </Text>
              <View style={styles.heroPills}>
                {role.trim() ? (
                  <View style={styles.heroPill}>
                    <Ionicons name="ribbon-outline" size={12} color="#FDE047" />
                    <Text style={styles.heroPillText}>{role.trim()}</Text>
                  </View>
                ) : null}
                {college.trim() ? (
                  <View style={styles.heroPill}>
                    <Ionicons name="school-outline" size={12} color="#93C5FD" />
                    <Text style={styles.heroPillText} numberOfLines={1}>
                      {college.trim()}
                    </Text>
                  </View>
                ) : null}
              </View>
            </View>

            {/* Personal Activity Stats */}
            <View style={styles.statsRow}>
              <View
                style={[
                  styles.statBox,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Text style={[styles.statNum, { color: accent }]}>
                  {state.festivals.length}
                </Text>
                <Text style={[styles.statLbl, { color: colors.textSoft }]}>
                  Festivals
                </Text>
              </View>
              <View
                style={[
                  styles.statBox,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Text style={[styles.statNum, { color: colors.danger }]}>
                  {favoriteFestivals.length}
                </Text>
                <Text style={[styles.statLbl, { color: colors.textSoft }]}>
                  Favorites
                </Text>
              </View>
              <View
                style={[
                  styles.statBox,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Text style={[styles.statNum, { color: colors.success }]}>
                  {completedTasks}
                </Text>
                <Text style={[styles.statLbl, { color: colors.textSoft }]}>
                  Tasks Done
                </Text>
              </View>
            </View>

            {/* Edit Details Form */}
            <View
              style={[
                styles.formCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.cardTitle, { color: colors.text }]}>
                Personal Details
              </Text>

              <View style={styles.field}>
                <Text style={[styles.label, { color: colors.textMuted }]}>
                  Full Name *
                </Text>
                <TextInput
                  value={name}
                  onChangeText={(v) => {
                    setName(v);
                    setError('');
                  }}
                  placeholder="Your full name"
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
                  Email Address *
                </Text>
                <TextInput
                  value={email}
                  onChangeText={(v) => {
                    setEmail(v);
                    setError('');
                  }}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  placeholder="student@college.edu"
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
                  College / Department
                </Text>
                <TextInput
                  value={college}
                  onChangeText={setCollege}
                  placeholder="e.g. B.Sc. IT • Student Council"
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
                  Role / Club Position
                </Text>
                <TextInput
                  value={role}
                  onChangeText={setRole}
                  placeholder="e.g. Event Coordinator"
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
                  Short Bio
                </Text>
                <TextInput
                  value={bio}
                  onChangeText={setBio}
                  placeholder="Tell your team what you love organizing..."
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

              {error ? (
                <View
                  style={[
                    styles.errorBanner,
                    { backgroundColor: colors.dangerSoft },
                  ]}
                >
                  <Ionicons
                    name="alert-circle-outline"
                    size={16}
                    color={colors.danger}
                  />
                  <Text style={[styles.errorText, { color: colors.danger }]}>
                    {error}
                  </Text>
                </View>
              ) : null}

              <TouchableOpacity
                activeOpacity={0.85}
                onPress={handleSave}
                disabled={saving}
                style={[
                  styles.saveBtn,
                  { backgroundColor: accent, opacity: saving ? 0.7 : 1 },
                ]}
              >
                {saving ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <>
                    <Ionicons
                      name="checkmark-circle-outline"
                      size={18}
                      color="#FFFFFF"
                    />
                    <Text style={styles.saveText}>Save Profile Changes</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>

            {/* Security & Sign Out */}
            <View
              style={[
                styles.secCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <View style={styles.secRow}>
                <Ionicons
                  name="shield-checkmark-outline"
                  size={18}
                  color={colors.success}
                />
                <Text style={[styles.secText, { color: colors.textMuted }]}>
                  {Platform.OS === 'web'
                    ? 'Stored locally in browser storage (salted SHA-256).'
                    : 'Protected locally via Expo SecureStore (salted SHA-256).'}
                </Text>
              </View>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={handleSignOut}
                style={[
                  styles.signOutBtn,
                  { backgroundColor: colors.dangerSoft },
                ]}
              >
                <Ionicons
                  name="log-out-outline"
                  size={18}
                  color={colors.danger}
                />
                <Text style={[styles.signOutText, { color: colors.danger }]}>
                  Sign Out
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  outer: { flex: 1, alignItems: 'center' },
  flex: { flex: 1, width: '100%', alignItems: 'center' },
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
  headerCenter: { flex: 1 },
  headerTitle: { fontSize: 20, fontWeight: '800' },
  headerSub: { fontSize: 11 },
  content: {
    paddingHorizontal: 18,
    paddingTop: 4,
    gap: 13,
  },
  heroCard: {
    borderRadius: 24,
    padding: 20,
    alignItems: 'center',
    overflow: 'hidden',
    position: 'relative',
    gap: 6,
  },
  heroOrb: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    top: -55,
    right: -40,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.4)',
    marginBottom: 4,
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '900',
  },
  heroName: {
    color: '#FFFFFF',
    fontSize: 21,
    fontWeight: '800',
  },
  heroEmail: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 13,
  },
  heroPills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 7,
    marginTop: 6,
  },
  heroPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.14)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  heroPillText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statBox: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 13,
    alignItems: 'center',
    gap: 2,
  },
  statNum: {
    fontSize: 21,
    fontWeight: '900',
  },
  statLbl: {
    fontSize: 11,
    fontWeight: '600',
  },
  formCard: {
    borderWidth: 1,
    borderRadius: 22,
    padding: 18,
    gap: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  field: {
    gap: 5,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
  },
  input: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 13,
    paddingVertical: 11,
    fontSize: 14,
  },
  multiline: {
    minHeight: 74,
    textAlignVertical: 'top',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12,
  },
  errorText: {
    fontSize: 12,
    fontWeight: '700',
    flex: 1,
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 2,
  },
  saveText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  secCard: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 15,
    gap: 12,
  },
  secRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  secText: {
    fontSize: 12,
    lineHeight: 17,
    flex: 1,
  },
  signOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 12,
    borderRadius: 14,
  },
  signOutText: {
    fontSize: 14,
    fontWeight: '800',
  },
});
