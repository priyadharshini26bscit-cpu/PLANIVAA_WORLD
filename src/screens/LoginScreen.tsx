import React, { useState } from 'react';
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
import { isValidEmail } from '../auth/crypto';
import { PlanivaLogo } from '../components/PlanivaLogo';
import { usePlaniva } from '../store';

interface LoginScreenProps {
  onGoToRegister: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onGoToRegister }) => {
  const insets = useSafeAreaInsets();
  const { state, colors, activeFestival, toggleTheme } = usePlaniva();
  const { login, lockoutSeconds } = useAuth();

  const accent = activeFestival.accentColor || colors.primary;
  const heroBg = state.themeMode === 'dark' ? '#251F4E' : '#1E1B4B';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const locked = lockoutSeconds > 0;

  const handleLogin = async () => {
    if (submitting || locked) return;
    setError('');

    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await login(email, password);
      if (!result.ok && result.error) {
        setError(result.error);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={[styles.outer, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            styles.scroll,
            {
              paddingTop: Math.max(insets.top + 14, 24),
              paddingBottom: Math.max(insets.bottom + 24, 30),
            },
          ]}
        >
          <View style={styles.shell}>
            {/* Top Bar */}
            <View style={styles.topRow}>
              <View
                style={[
                  styles.securePill,
                  { backgroundColor: colors.successSoft },
                ]}
              >
                <Ionicons
                  name="shield-checkmark"
                  size={13}
                  color={colors.success}
                />
                <Text
                  style={[styles.securePillText, { color: colors.success }]}
                >
                  Secure Login
                </Text>
              </View>
              <TouchableOpacity
                onPress={toggleTheme}
                activeOpacity={0.8}
                style={[
                  styles.themeBtn,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ]}
                accessibilityLabel="Toggle dark mode"
              >
                <Ionicons
                  name={
                    state.themeMode === 'dark' ? 'sunny-outline' : 'moon-outline'
                  }
                  size={18}
                  color={colors.text}
                />
              </TouchableOpacity>
            </View>

            {/* Hero Header */}
            <View style={[styles.heroCard, { backgroundColor: heroBg }]}>
              <View
                style={[styles.heroOrb, { backgroundColor: `${accent}48` }]}
              />
              <View style={styles.heroOrbTwo} />
              <PlanivaLogo
                accentColor={accent}
                textColor="#FFFFFF"
                subtitleColor="rgba(255,255,255,0.8)"
                size="lg"
                showSubtitle
                subtitleText="Student Festival Planner"
                inverted
              />
              <Text style={styles.heroHeadline}>Welcome back!</Text>
              <Text style={styles.heroCopy}>
                Sign in with your registered email and password to access your
                festivals, schedules, checklists, and budgets.
              </Text>
            </View>

            {/* Login Form Card */}
            <View
              style={[
                styles.formCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
            >
              <Text style={[styles.cardTitle, { color: colors.text }]}>
                Sign In to Planiva
              </Text>

              {/* Email */}
              <View style={styles.field}>
                <Text style={[styles.label, { color: colors.textMuted }]}>
                  Email Address
                </Text>
                <View
                  style={[
                    styles.inputWrap,
                    {
                      backgroundColor: colors.surfaceAlt,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Ionicons
                    name="mail-outline"
                    size={18}
                    color={colors.textSoft}
                  />
                  <TextInput
                    value={email}
                    onChangeText={(v) => {
                      setEmail(v);
                      setError('');
                    }}
                    placeholder="student@college.edu"
                    placeholderTextColor={colors.textSoft}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="email"
                    style={[styles.input, { color: colors.text }]}
                  />
                </View>
              </View>

              {/* Password */}
              <View style={styles.field}>
                <Text style={[styles.label, { color: colors.textMuted }]}>
                  Password
                </Text>
                <View
                  style={[
                    styles.inputWrap,
                    {
                      backgroundColor: colors.surfaceAlt,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Ionicons
                    name="lock-closed-outline"
                    size={18}
                    color={colors.textSoft}
                  />
                  <TextInput
                    value={password}
                    onChangeText={(v) => {
                      setPassword(v);
                      setError('');
                    }}
                    placeholder="Enter your password"
                    placeholderTextColor={colors.textSoft}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="current-password"
                    onSubmitEditing={handleLogin}
                    style={[styles.input, { color: colors.text }]}
                  />
                  <TouchableOpacity
                    onPress={() => setShowPassword((prev) => !prev)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    accessibilityLabel={
                      showPassword ? 'Hide password' : 'Show password'
                    }
                  >
                    <Ionicons
                      name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                      size={19}
                      color={colors.textSoft}
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Lockout or Error Banner */}
              {locked ? (
                <View
                  style={[
                    styles.banner,
                    { backgroundColor: colors.warningSoft },
                  ]}
                >
                  <Ionicons
                    name="time-outline"
                    size={16}
                    color={colors.warning}
                  />
                  <Text style={[styles.bannerText, { color: colors.warning }]}>
                    Too many failed attempts. Please wait {lockoutSeconds}s.
                  </Text>
                </View>
              ) : error ? (
                <View
                  style={[
                    styles.banner,
                    { backgroundColor: colors.dangerSoft },
                  ]}
                >
                  <Ionicons
                    name="alert-circle-outline"
                    size={16}
                    color={colors.danger}
                  />
                  <Text style={[styles.bannerText, { color: colors.danger }]}>
                    {error}
                  </Text>
                </View>
              ) : null}

              {/* Submit Button */}
              <TouchableOpacity
                activeOpacity={0.86}
                onPress={handleLogin}
                disabled={submitting || locked}
                style={[
                  styles.submitBtn,
                  {
                    backgroundColor: accent,
                    opacity: submitting || locked ? 0.65 : 1,
                  },
                ]}
              >
                {submitting ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <>
                    <Ionicons
                      name="log-in-outline"
                      size={18}
                      color="#FFFFFF"
                    />
                    <Text style={styles.submitText}>Sign In</Text>
                  </>
                )}
              </TouchableOpacity>

              {/* Switch to Registration Screen */}
              <View style={styles.dividerRow}>
                <View
                  style={[styles.dividerLine, { backgroundColor: colors.border }]}
                />
                <Text style={[styles.dividerText, { color: colors.textSoft }]}>
                  New to Planiva?
                </Text>
                <View
                  style={[styles.dividerLine, { backgroundColor: colors.border }]}
                />
              </View>

              <TouchableOpacity
                activeOpacity={0.85}
                onPress={onGoToRegister}
                style={[
                  styles.secondaryBtn,
                  {
                    backgroundColor: colors.surfaceAlt,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Ionicons
                  name="person-add-outline"
                  size={17}
                  color={accent}
                />
                <Text style={[styles.secondaryText, { color: colors.text }]}>
                  Create New Account
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.securityNote}>
              <Ionicons
                name="lock-closed"
                size={13}
                color={colors.textSoft}
              />
              <Text
                style={[styles.securityNoteText, { color: colors.textSoft }]}
              >
                Secured locally with salted SHA-256 hashing and Expo
                SecureStore on mobile.
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  outer: { flex: 1 },
  flex: { flex: 1 },
  scroll: {
    flexGrow: 1,
    alignItems: 'center',
    paddingHorizontal: 18,
  },
  shell: {
    width: '100%',
    maxWidth: 460,
    gap: 14,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  securePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
  },
  securePillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  themeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCard: {
    borderRadius: 24,
    padding: 20,
    overflow: 'hidden',
    position: 'relative',
    gap: 10,
  },
  heroOrb: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    top: -50,
    right: -40,
  },
  heroOrbTwo: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(124, 58, 237, 0.25)',
    bottom: -40,
    left: -20,
  },
  heroHeadline: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
    marginTop: 4,
    letterSpacing: -0.2,
  },
  heroCopy: {
    color: 'rgba(255,255,255,0.84)',
    fontSize: 13,
    lineHeight: 19,
  },
  formCard: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 20,
    gap: 14,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  field: {
    gap: 6,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 13,
    gap: 9,
    minHeight: 48,
  },
  input: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 10,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
  },
  bannerText: {
    fontSize: 12,
    fontWeight: '700',
    flex: 1,
    lineHeight: 17,
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 2,
  },
  submitText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 2,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    fontSize: 11,
    fontWeight: '600',
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 14,
    borderWidth: 1,
  },
  secondaryText: {
    fontSize: 14,
    fontWeight: '700',
  },
  securityNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 7,
    paddingHorizontal: 6,
  },
  securityNoteText: {
    fontSize: 11,
    lineHeight: 16,
    flex: 1,
  },
});
