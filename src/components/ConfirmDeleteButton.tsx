import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { usePlaniva } from '../store';

interface ConfirmDeleteButtonProps {
  label?: string;
  confirmLabel?: string;
  onConfirm: () => void;
}

export const ConfirmDeleteButton: React.FC<ConfirmDeleteButtonProps> = ({
  label = 'Delete',
  confirmLabel = 'Tap again to confirm',
  onConfirm,
}) => {
  const { colors } = usePlaniva();
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (!armed) return;
    const timer = setTimeout(() => setArmed(false), 3500);
    return () => clearTimeout(timer);
  }, [armed]);

  const handlePress = () => {
    if (!armed) {
      setArmed(true);
      return;
    }
    setArmed(false);
    onConfirm();
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={0.8}
      style={[
        styles.btn,
        {
          backgroundColor: armed ? colors.danger : colors.dangerSoft,
        },
      ]}
    >
      <Ionicons
        name="trash-outline"
        size={16}
        color={armed ? '#FFFFFF' : colors.danger}
      />
      <Text
        style={[
          styles.text,
          { color: armed ? '#FFFFFF' : colors.danger },
        ]}
      >
        {armed ? confirmLabel : label}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 14,
  },
  text: {
    fontSize: 14,
    fontWeight: '700',
  },
});
