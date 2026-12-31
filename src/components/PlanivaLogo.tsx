import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface PlanivaLogoProps {
  accentColor: string;
  textColor: string;
  subtitleColor?: string;
  size?: 'sm' | 'md' | 'lg';
  showSubtitle?: boolean;
  subtitleText?: string;
  inverted?: boolean;
}

export const PlanivaLogo: React.FC<PlanivaLogoProps> = ({
  accentColor,
  textColor,
  subtitleColor,
  size = 'sm',
  showSubtitle = false,
  subtitleText = 'Student Festival Planner',
  inverted = false,
}) => {
  const dim = size === 'lg' ? 50 : size === 'md' ? 40 : 32;
  const radius = size === 'lg' ? 16 : size === 'md' ? 13 : 11;
  const iconSize = size === 'lg' ? 25 : size === 'md' ? 20 : 16;
  const titleSize = size === 'lg' ? 26 : size === 'md' ? 21 : 18;
  const dotSize = size === 'lg' ? 13 : size === 'md' ? 10 : 8;

  return (
    <View style={styles.row}>
      <View
        style={[
          styles.badge,
          {
            width: dim,
            height: dim,
            borderRadius: radius,
            backgroundColor: inverted ? 'rgba(255,255,255,0.24)' : accentColor,
            borderColor: inverted ? 'rgba(255,255,255,0.45)' : 'transparent',
            borderWidth: inverted ? 1 : 0,
          },
        ]}
      >
        <View
          style={[
            styles.innerGlow,
            {
              width: dim * 0.72,
              height: dim * 0.72,
              borderRadius: radius * 0.72,
            },
          ]}
        />
        <Ionicons name="sparkles" size={iconSize} color="#FFFFFF" />
        <View
          style={[
            styles.accentDot,
            {
              width: dotSize,
              height: dotSize,
              borderRadius: dotSize / 2,
              backgroundColor: inverted ? '#FDE047' : '#FDE047',
              borderColor: inverted ? accentColor : '#FFFFFF',
            },
          ]}
        />
      </View>

      <View style={styles.textWrap}>
        <View style={styles.wordmarkRow}>
          <Text
            style={[
              styles.wordmark,
              {
                color: textColor,
                fontSize: titleSize,
              },
            ]}
          >
            PLANIVA
          </Text>
          {size !== 'sm' && (
            <View
              style={[
                styles.dotSeparator,
                { backgroundColor: inverted ? '#FDE047' : accentColor },
              ]}
            />
          )}
        </View>
        {showSubtitle && (
          <Text
            style={[
              styles.subtitle,
              {
                color: subtitleColor ?? textColor,
                fontSize: size === 'lg' ? 12 : 11,
              },
            ]}
            numberOfLines={1}
          >
            {subtitleText}
          </Text>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'visible',
  },
  innerGlow: {
    position: 'absolute',
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  accentDot: {
    position: 'absolute',
    top: -2,
    right: -2,
    borderWidth: 1.5,
  },
  textWrap: {
    justifyContent: 'center',
  },
  wordmarkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  wordmark: {
    fontWeight: '900',
    letterSpacing: 0.9,
  },
  dotSeparator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 2,
  },
  subtitle: {
    fontWeight: '600',
    marginTop: 1,
    letterSpacing: 0.1,
  },
});
