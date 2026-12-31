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

interface RegisterScreenProps {
  onGoToLogin: () => void;
}

interface FieldErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  general?: string;
}

export const RegisterScreen: React.FC<RegisterScreenProps> = ({
  onGoToLogin,
}) => {
  const insets = useSafeAreaInsets();
  const { state, colors, activeFestival, toggleTheme } = usePlaniva();
  const { register } = useAuth();

  const accent = activeFestival.accentColor || colors.primary;
  const heroBg = state.themeMode === 'dark' ? '#251F4E' : '#1E1B4B';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  const pwEvaluation = useMemo(() => evaluatePassword(password), [password]);

  const initials = useMemo(() => {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return '';
    return parts
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? '')
      .join('');
  }, [name]);

  const strengthColor =
    pwEvaluation.score <= 1
      ? colors.danger
      : pwEvaluation.score === 2
      ? colors.warning
      : pwEvaluation.score === 3
      ? '#3B82F6'
      : colors.success;

  const clearFieldError = (key: keyof FieldErrors) => {
    if (!errors[key] && !errors.general) return;
    setErrors((prev) => ({ ...prev, [key]: undefined, general: undefined }));
  };

  const handleRegister = async () => {
    if (submitting) return;

    const nextErrors: FieldErrors = {};
    const trimmedName = name.trim();

    if (trimmedName.length < 2) {
      nextErrors.name = 'Enter your full name (at least 2 characters).';
    }
    if (!isValidEmail(email)) {
      nextErrors.email = 'Enter a valid email address (e.g. you@college.edu).';
    }
    if (!pwEvaluation.valid) {
      nextErrors.password =
        'Include 8+ characters, uppercase, lowercase, and a number.';
    }
    if (confirmPassword !== password || !confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const result = await register(trimmedName, email, password);
      if (!result.ok && result.error) {
        setErrors({ general: result.error });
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
              <TouchableOpacity
                onPress={onGoToLogin}
                activeOpacity={0.8}
                style={[
                  styles.backBtn,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ]}
                accessibilityLabel="Back to Sign In"
              >
                <Ionicons name="arrow-back" size={16} color={colors.text} />
                <Text style={[styles.backText, { color: colors.text }]}>
                  Sign In
                </Text>
              </TouchableOpacity>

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

            {/* Brand Header with Live Avatar Preview */}
            <View style={[styles.heroCard, { backgroundColor: heroBg }]}>
              <View
                style={[styles.heroOrb, { backgroundColor: `${accent}48` }]}
              />
              <View style={styles.heroOrbTwo} />

              <View style={styles.heroTopRow}>
                <PlanivaLogo
                  accentColor={accent}
                  textColor="#FFFFFF"
                  subtitleColor="rgba(255,255,255,0.78)"
                  size="md"
                  showSubtitle
                  subtitleText="Create Student Account"
                  inverted
                />
                <View style={[styles.avatarPreview, { backgroundColor: accent }]}>
                  {initials ? (
                    <Text style={styles.avatarInitials}>{initials}</Text>
                  ) : (
                    <Ionicons name="person-outline" size={20} color="#FFFFFF" />
                  )}
                </View>
              </View>

              <Text style={styles.heroCopy}>
                Join Planiva with your name, email, and a strong password to
                organize college festivals smoothly.
              </Text>
            </View>

            {/* Registration Form Card */}
            <View
              style={[
                styles.formCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
            >
              <View style={styles.cardHeader}>
                <Text style={[styles.cardTitle, { color: colors.text }]}>
                  User Registration
                </Text>
                <View
                  style={[
                    styles.stepPill,
                    { backgroundColor: colors.successSoft },
                  ]}
                >
                  <Ionicons
                    name="shield-checkmark"
                    size={12}
                    color={colors.success}
                  />
                  <Text
                    style={[styles.stepPillText, { color: colors.success }]}
                  >
                    Salted SHA-256
                  </Text>
                </View>
              </View>

              {/* Full Name */}
              <View style={styles.field}>
                <Text style={[styles.label, { color: colors.textMuted }]}>
                  Full Name *
                </Text>
                <View
                  style={[
                    styles.inputWrap,
                    {
                      backgroundColor: colors.surfaceAlt,
                      borderColor: errors.name ? colors.danger : colors.border,
                    },
                  ]}
                >
                  <Ionicons
                    name="person-outline"
                    size={18}
                    color={errors.name ? colors.danger : colors.textSoft}
                  />
                  <TextInput
                    value={name}
                    onChangeText={(v) => {
                      setName(v);
                      clearFieldError('name');
                    }}
                    placeholder="e.g. Priya Dharshini"
                    placeholderTextColor={colors.textSoft}
                    autoCapitalize="words"
                    autoComplete="name"
                    style={[styles.input, { color: colors.text }]}
                  />
                </View>
                {errors.name ? (
                  <Text style={[styles.fieldError, { color: colors.danger }]}>
                    {errors.name}
                  </Text>
                ) : null}
              </View>

              {/* Email */}
              <View style={styles.field}>
                <Text style={[styles.label, { color: colors.textMuted }]}>
                  Email Address *
                </Text>
                <View
                  style={[
                    styles.inputWrap,
                    {
                      backgroundColor: colors.surfaceAlt,
                      borderColor: errors.email ? colors.danger : colors.border,
                    },
                  ]}
                >
                  <Ionicons
                    name="mail-outline"
                    size={18}
                    color={errors.email ? colors.danger : colors.textSoft}
                  />
                  <TextInput
                    value={email}
                    onChangeText={(v) => {
                      setEmail(v);
                      clearFieldError('email');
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
                {errors.email ? (
                  <Text style={[styles.fieldError, { color: colors.danger }]}>
                    {errors.email}
                  </Text>
                ) : null}
              </View>

              {/* Password */}
              <View style={styles.field}>
                <Text style={[styles.label, { color: colors.textMuted }]}>
                  Password *
                </Text>
                <View
                  style={[
                    styles.inputWrap,
                    {
                      backgroundColor: colors.surfaceAlt,
                      borderColor: errors.password
                        ? colors.danger
                        : colors.border,
                    },
                  ]}
                >
                  <Ionicons
                    name="lock-closed-outline"
                    size={18}
                    color={errors.password ? colors.danger : colors.textSoft}
                  />
                  <TextInput
                    value={password}
                    onChangeText={(v) => {
                      setPassword(v);
                      clearFieldError('password');
                    }}
                    placeholder="Create a strong password"
                    placeholderTextColor={colors.textSoft}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="new-password"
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

                {/* Live Strength Meter */}
                <View style={styles.strengthWrap}>
                  {password.length > 0 && (
                    <>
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
                          style={[
                            styles.strengthLabel,
                            { color: strengthColor },
                          ]}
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
                    </>
                  )}
                  <View style={styles.ruleRow}>
                    <RulePill
                      met={pwEvaluation.rules.minLength}
                      label="8+ chars"
                      colors={colors}
                    />
                    <RulePill
                      met={pwEvaluation.rules.hasUpper}
                      label="Uppercase"
                      colors={colors}
                    />
                    <RulePill
                      met={pwEvaluation.rules.hasLower}
                      label="Lowercase"
                      colors={colors}
                    />
                    <RulePill
                      met={pwEvaluation.rules.hasNumber}
                      label="Number"
                      colors={colors}
                    />
                  </View>
                </View>

                {errors.password ? (
                  <Text style={[styles.fieldError, { color: colors.danger }]}>
                    {errors.password}
                  </Text>
                ) : null}
              </View>

              {/* Confirm Password */}
              <View style={styles.field}>
                <Text style={[styles.label, { color: colors.textMuted }]}>
                  Confirm Password *
                </Text>
                <View
                  style={[
                    styles.inputWrap,
                    {
                      backgroundColor: colors.surfaceAlt,
                      borderColor: errors.confirmPassword
                        ? colors.danger
                        : colors.border,
                    },
                  ]}
                >
                  <Ionicons
                    name="shield-checkmark-outline"
                    size={18}
                    color={
                      errors.confirmPassword ? colors.danger : colors.textSoft
                    }
                  />
                  <TextInput
                    value={confirmPassword}
                    onChangeText={(v) => {
                      setConfirmPassword(v);
                      clearFieldError('confirmPassword');
                    }}
                    placeholder="Re-enter your password"
                    placeholderTextColor={colors.textSoft}
                    secureTextEntry={!showConfirm}
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="new-password"
                    onSubmitEditing={handleRegister}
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
                {errors.confirmPassword ? (
                  <Text style={[styles.fieldError, { color: colors.danger }]}>
                    {errors.confirmPassword}
                  </Text>
                ) : null}
              </View>

              {errors.general ? (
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
                    {errors.general}
                  </Text>
                </View>
              ) : null}

              {/* Submit Button */}
              <TouchableOpacity
                activeOpacity={0.86}
                onPress={handleRegister}
                disabled={submitting}
                style={[
                  styles.submitBtn,
                  {
                    backgroundColor: accent,
                    opacity: submitting ? 0.65 : 1,
                  },
                ]}
              >
                {submitting ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <>
                    <Ionicons
                      name="person-add-outline"
                      size={18}
                      color="#FFFFFF"
                    />
                    <Text style={styles.submitText}>Register & Continue</Text>
                  </>
                )}
              </TouchableOpacity>

              <View style={styles.footerRow}>
                <Text style={[styles.footerText, { color: colors.textMuted }]}>
                  Already registered?
                </Text>
                <TouchableOpacity onPress={onGoToLogin}>
                  <Text style={[styles.footerLink, { color: accent }]}>
                    Sign In
                  </Text>
                </TouchableOpacity>
              </View>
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
                Your password is never stored in plain text. Accounts are saved
                locally on this device via salted SHA-256 + Expo SecureStore.
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

interface RulePillProps {
  met: boolean;
  label: string;
  colors: ReturnType<typeof usePlaniva>['colors'];
}

const RulePill: React.FC<RulePillProps> = ({ met, label, colors }) => (
  <View
    style={[
      styles.ruleBadge,
      { backgroundColor: met ? colors.successSoft : colors.surfaceAlt },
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
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  backText: {
    fontSize: 13,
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
    padding: 18,
    overflow: 'hidden',
    position: 'relative',
    gap: 10,
  },
  heroOrb: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    top: -45,
    right: -35,
  },
  heroOrbTwo: {
    position: 'absolute',
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'rgba(124, 58, 237, 0.25)',
    bottom: -35,
    left: -20,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  avatarPreview: {
    width: 44,
    height: 44,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  avatarInitials: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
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
    gap: 13,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  stepPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  stepPillText: {
    fontSize: 10,
    fontWeight: '700',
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
  fieldError: {
    fontSize: 11,
    fontWeight: '600',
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
