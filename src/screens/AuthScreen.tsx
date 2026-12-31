import React, { useMemo, useState } from 'react';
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
import { evaluatePassword, isValidEmail } from '../auth/crypto';
import { PlanivaLogo } from '../components/PlanivaLogo';
import { ProgressBar } from '../components/ProgressBar';
import { usePlaniva } from '../store';

type AuthMode = 'login' | 'register';

export const AuthScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const { state, colors, activeFestival, toggleTheme } = usePlaniva();
  const { login, register, lockoutSeconds, hasRegisteredAccounts } = useAuth();

  const accent = activeFestival.accentColor || colors.primary;
  const heroBg = state.themeMode === 'dark' ? '#251F4E' : '#1E1B4B';

  const [mode, setMode] = useState<AuthMode>(
    hasRegisteredAccounts ? 'login' : 'register'
  );
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const pwEvaluation = useMemo(() => evaluatePassword(password), [password]);

  const strengthColor =
    pwEvaluation.score <= 1
      ? colors.danger
      : pwEvaluation.score === 2
      ? colors.warning
      : pwEvaluation.score === 3
      ? '#3B82F6'
      : colors.success;

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setError('');
    setConfirmPassword('');
  };

  const handleSubmit = async () => {
    if (submitting || lockoutSeconds > 0) return;
    setError('');

    if (mode === 'register') {
      if (name.trim().length < 2) {
        setError('Please enter your full name.');
        return;
      }
      if (!isValidEmail(email)) {
        setError('Please enter a valid email address.');
        return;
      }
      if (!pwEvaluation.valid) {
        setError(
          'Password must be 8+ chars with uppercase, lowercase, and a number.'
        );
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    } else {
      if (!isValidEmail(email)) {
        setError('Please enter a valid email address.');
        return;
      }
      if (!password) {
        setError('Please enter your password.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const result =
        mode === 'register'
          ? await register(name, email, password)
          : await login(email, password);
      if (!result.ok && result.error) {
        setError(result.error);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const locked = mode === 'login' && lockoutSeconds > 0;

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
              <View style={styles.securePillWrap}>
                <View
                  style={[
                    styles.securePill,
                    {
                      backgroundColor: colors.successSoft,
                    },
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
                    Encrypted Local Auth
                  </Text>
                </View>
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

            {/* Brand Hero Card */}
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
              <Text style={styles.heroHeadline}>
                {mode === 'login'
                  ? 'Welcome back, organizer!'
                  : 'Create your Planiva account'}
              </Text>
              <Text style={styles.heroCopy}>
                {mode === 'login'
                  ? 'Sign in with your email and password to manage campus festivals, schedules, and budgets.'
                  : 'Set up your student account to plan events, coordinate tasks, and track fest funds safely.'}
              </Text>
            </View>

            {/* Auth Form Card */}
            <View
              style={[
                styles.formCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
            >
              {/* Mode Switcher */}
              <View
                style={[
                  styles.segmented,
                  {
                    backgroundColor: colors.surfaceAlt,
                    borderColor: colors.border,
                  },
                ]}
              >
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => switchMode('login')}
                  style={[
                    styles.segTab,
                    mode === 'login' && {
                      backgroundColor: colors.surface,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.segText,
                      {
                        color: mode === 'login' ? colors.text : colors.textSoft,
                        fontWeight: mode === 'login' ? '800' : '600',
                      },
                    ]}
                  >
                    Sign In
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => switchMode('register')}
                  style={[
                    styles.segTab,
                    mode === 'register' && {
                      backgroundColor: colors.surface,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.segText,
                      {
                        color:
                          mode === 'register' ? colors.text : colors.textSoft,
                        fontWeight: mode === 'register' ? '800' : '600',
                      },
                    ]}
                  >
                    Create Account
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Full Name (Registration Only) */}
              {mode === 'register' && (
                <View style={styles.field}>
                  <Text style={[styles.label, { color: colors.textMuted }]}>
                    Full Name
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
                      name="person-outline"
                      size={18}
                      color={colors.textSoft}
                    />
                    <TextInput
                      value={name}
                      onChangeText={(v) => {
                        setName(v);
                        setError('');
                      }}
                      placeholder="e.g. Priya Dharshini"
                      placeholderTextColor={colors.textSoft}
                      autoCapitalize="words"
                      autoComplete="name"
                      style={[styles.input, { color: colors.text }]}
                    />
                  </View>
                </View>
              )}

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
                    placeholder={
                      mode === 'register'
                        ? 'Create a strong password'
                        : 'Enter your password'
                    }
                    placeholderTextColor={colors.textSoft}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete={
                      mode === 'register' ? 'new-password' : 'current-password'
                    }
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

                {/* Live Password Strength Meter on Register */}
                {mode === 'register' && password.length > 0 && (
                  <View style={styles.strengthWrap}>
                    <View style={styles.strengthTop}>
                      <Text
                        style={[
                          styles.strengthTitle,
                          { color: colors.textSoft },
                        ]}
                      >
                        Password strength
                      </Text>
                      <Text
                        style={[styles.strengthLabel, { color: strengthColor }]}
                      >
                        {pwEvaluation.label}
                      </Text>
                    </View>
                    <ProgressBar
                      progress={pwEvaluation.score / 4}
                      trackColor={colors.surfaceAlt}
                      fillColor={strengthColor}
                      height={6}
                    />
                    <View style={styles.ruleRow}>
                      <RuleBadge
                        met={pwEvaluation.rules.minLength}
                        label="8+ chars"
                        colors={colors}
                      />
                      <RuleBadge
                        met={pwEvaluation.rules.hasUpper}
                        label="A-Z"
                        colors={colors}
                      />
                      <RuleBadge
                        met={pwEvaluation.rules.hasLower}
                        label="a-z"
                        colors={colors}
                      />
                      <RuleBadge
                        met={pwEvaluation.rules.hasNumber}
                        label="0-9"
                        colors={colors}
                      />
                    </View>
                  </View>
                )}
              </View>

              {/* Confirm Password (Registration Only) */}
              {mode === 'register' && (
                <View style={styles.field}>
                  <Text style={[styles.label, { color: colors.textMuted }]}>
                    Confirm Password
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
                      name="shield-outline"
                      size={18}
                      color={colors.textSoft}
                    />
                    <TextInput
                      value={confirmPassword}
                      onChangeText={(v) => {
                        setConfirmPassword(v);
                        setError('');
                      }}
                      placeholder="Re-enter your password"
                      placeholderTextColor={colors.textSoft}
                      secureTextEntry={!showConfirm}
                      autoCapitalize="none"
                      autoCorrect={false}
                      autoComplete="new-password"
                      style={[styles.input, { color: colors.text }]}
                    />
                    <TouchableOpacity
                      onPress={() => setShowConfirm((prev) => !prev)}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      accessibilityLabel={
                        showConfirm
                          ? 'Hide confirm password'
                          : 'Show confirm password'
                      }
                    >
                      <Ionicons
                        name={showConfirm ? 'eye-off-outline' : 'eye-outline'}
                        size={19}
                        color={colors.textSoft}
                      />
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              {/* Lockout or Error Banner */}
              {locked ? (
                <View
                  style={[
                    styles.errorBanner,
                    { backgroundColor: colors.warningSoft },
                  ]}
                >
                  <Ionicons
                    name="time-outline"
                    size={16}
                    color={colors.warning}
                  />
                  <Text
                    style={[styles.errorBannerText, { color: colors.warning }]}
                  >
                    Too many failed tries. Please wait {lockoutSeconds}s.
                  </Text>
                </View>
              ) : error ? (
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
                  <Text
                    style={[styles.errorBannerText, { color: colors.danger }]}
                  >
                    {error}
                  </Text>
                </View>
              ) : null}

              {/* Submit Button */}
              <TouchableOpacity
                activeOpacity={0.86}
                onPress={handleSubmit}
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
                      name={
                        mode === 'register'
                          ? 'person-add-outline'
                          : 'log-in-outline'
                      }
                      size={18}
                      color="#FFFFFF"
                    />
                    <Text style={styles.submitText}>
                      {mode === 'register' ? 'Create Account' : 'Sign In'}
                    </Text>
                  </>
                )}
              </TouchableOpacity>

              {/* Toggle Footer */}
              <View style={styles.footerRow}>
                <Text style={[styles.footerText, { color: colors.textMuted }]}>
                  {mode === 'register'
                    ? 'Already have an account?'
                    : "Don't have an account?"}
                </Text>
                <TouchableOpacity
                  onPress={() =>
                    switchMode(mode === 'register' ? 'login' : 'register')
                  }
                >
                  <Text style={[styles.footerLink, { color: accent }]}>
                    {mode === 'register' ? 'Sign In' : 'Create Account'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Security Note */}
            <View style={styles.securityNote}>
              <Ionicons
                name="lock-closed"
                size={13}
                color={colors.textSoft}
              />
              <Text
                style={[styles.securityNoteText, { color: colors.textSoft }]}
              >
                Passwords are salted & SHA-256 hashed locally using Expo Crypto
                and stored via SecureStore on mobile. No remote server needed.
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

interface RuleBadgeProps {
  met: boolean;
  label: string;
  colors: ReturnType<typeof usePlaniva>['colors'];
}

const RuleBadge: React.FC<RuleBadgeProps> = ({ met, label, colors }) => (
  <View
    style={[
      styles.ruleBadge,
      {
        backgroundColor: met ? colors.successSoft : colors.surfaceAlt,
      },
    ]}
  >
    <Ionicons
      name={met ? 'checkmark-circle' : 'ellipse-outline'}
      size={11}
      color={met ? colors.success : colors.textSoft}
    />
    <Text
      style={[
        styles.ruleBadgeText,
        { color: met ? colors.success : colors.textSoft },
      ]}
    >
      {label}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  outer: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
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
  securePillWrap: {
    flexDirection: 'row',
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
    fontSize: 21,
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
    padding: 18,
    gap: 14,
  },
  segmented: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 14,
    padding: 4,
    gap: 4,
  },
  segTab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  segText: {
    fontSize: 13,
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
  strengthWrap: {
    gap: 6,
    marginTop: 2,
  },
  strengthTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  strengthTitle: {
    fontSize: 11,
    fontWeight: '600',
  },
  strengthLabel: {
    fontSize: 11,
    fontWeight: '800',
  },
  ruleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  ruleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 999,
  },
  ruleBadgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
  },
  errorBannerText: {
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
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  footerText: {
    fontSize: 13,
  },
  footerLink: {
    fontSize: 13,
    fontWeight: '800',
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
