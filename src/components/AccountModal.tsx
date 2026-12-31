import React from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../auth/AuthContext';
import { usePlaniva } from '../store';
import { ModalSheet } from './ModalSheet';

interface AccountModalProps {
  visible: boolean;
  onClose: () => void;
}

export const AccountModal: React.FC<AccountModalProps> = ({
  visible,
  onClose,
}) => {
  const { user, logout } = useAuth();
  const { colors, activeFestival, state } = usePlaniva();
  const accent = activeFestival.accentColor || colors.primary;

  if (!user) return null;

  const initials = user.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  const handleSignOut = async () => {
    await logout();
    onClose();
  };

  return (
    <ModalSheet
      visible={visible}
      title="Your Account"
      subtitle="Signed in to Planiva"
      onClose={onClose}
    >
      <View
        style={[
          styles.profileCard,
          { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
        ]}
      >
        <View style={[styles.avatar, { backgroundColor: accent }]}>
          <Text style={styles.avatarText}>{initials || 'S'}</Text>
        </View>
        <View style={styles.info}>
          <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
            {user.name}
          </Text>
          <Text
            style={[styles.email, { color: colors.textMuted }]}
            numberOfLines={1}
          >
            {user.email}
          </Text>
        </View>
      </View>

      <View
        style={[
          styles.metaBox,
          { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
        ]}
      >
        <View style={styles.metaRow}>
          <Ionicons
            name="shield-checkmark-outline"
            size={16}
            color={colors.success}
          />
          <Text style={[styles.metaText, { color: colors.textMuted }]}>
            Storage:{' '}
            {Platform.OS === 'web'
              ? 'Local Web Storage (SHA-256 salted)'
              : 'Expo SecureStore (SHA-256 salted)'}
          </Text>
        </View>
        <View style={styles.metaRow}>
          <Ionicons
            name="sparkles-outline"
            size={16}
            color={accent}
          />
          <Text style={[styles.metaText, { color: colors.textMuted }]}>
            Planning {state.festivals.length}{' '}
            {state.festivals.length === 1 ? 'festival' : 'festivals'}
          </Text>
        </View>
      </View>

      <TouchableOpacity
        activeOpacity={0.85}
        onPress={handleSignOut}
        style={[styles.signOutBtn, { backgroundColor: colors.dangerSoft }]}
      >
        <Ionicons name="log-out-outline" size={18} color={colors.danger} />
        <Text style={[styles.signOutText, { color: colors.danger }]}>
          Sign Out
        </Text>
      </TouchableOpacity>
    </ModalSheet>
  );
};

const styles = StyleSheet.create({
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    padding: 14,
    borderRadius: 18,
    borderWidth: 1,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '900',
  },
  info: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 16,
    fontWeight: '800',
  },
  email: {
    fontSize: 13,
  },
  metaBox: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 13,
    gap: 10,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  metaText: {
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  signOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 14,
    marginTop: 2,
  },
  signOutText: {
    fontSize: 14,
    fontWeight: '800',
  },
});
