import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getFestivalCoverImage } from '../festivalImages';
import { usePlaniva } from '../store';
import { FESTIVAL_CATEGORY_META } from '../theme';
import { Festival } from '../types';
import { formatCountdownLabel, formatDateRange } from '../utils';
import { EmptyState } from './EmptyState';
import { ModalSheet } from './ModalSheet';

interface FavoritesModalProps {
  visible: boolean;
  onOpenFestivalDetails: (festival: Festival) => void;
  onNotify?: (message: string) => void;
  onClose: () => void;
}

export const FavoritesModal: React.FC<FavoritesModalProps> = ({
  visible,
  onOpenFestivalDetails,
  onNotify,
  onClose,
}) => {
  const {
    state,
    colors,
    favoriteFestivals,
    toggleFestivalFavorite,
    setActiveFestival,
  } = usePlaniva();

  return (
    <ModalSheet
      visible={visible}
      title="Saved Festivals"
      subtitle={`${favoriteFestivals.length} ${
        favoriteFestivals.length === 1 ? 'favorite' : 'favorites'
      } bookmarked`}
      onClose={onClose}
    >
      {favoriteFestivals.length === 0 ? (
        <EmptyState
          icon="heart-outline"
          title="No favorite festivals yet"
          subtitle="Tap the heart icon on any festival card to save it here for quick access."
        />
      ) : (
        <View style={styles.list}>
          {favoriteFestivals.map((fest) => {
            const cMeta = FESTIVAL_CATEGORY_META[fest.category];
            const cBg =
              state.themeMode === 'dark' ? cMeta.bgDark : cMeta.bgLight;
            const countdown = formatCountdownLabel(fest.date);

            return (
              <TouchableOpacity
                key={fest.id}
                activeOpacity={0.85}
                onPress={() => {
                  setActiveFestival(fest.id);
                  onClose();
                  onOpenFestivalDetails(fest);
                }}
                style={[
                  styles.card,
                  {
                    backgroundColor: colors.surfaceAlt,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Image
                  source={getFestivalCoverImage(fest.category)}
                  style={styles.thumb}
                  resizeMode="cover"
                />
                <View style={styles.body}>
                  <View style={styles.badgeRow}>
                    <View style={[styles.catBadge, { backgroundColor: cBg }]}>
                      <Text style={[styles.catText, { color: cMeta.color }]}>
                        {fest.category}
                      </Text>
                    </View>
                    <Text style={[styles.countdown, { color: fest.accentColor }]}>
                      {countdown.value} {countdown.caption}
                    </Text>
                  </View>
                  <Text
                    style={[styles.name, { color: colors.text }]}
                    numberOfLines={1}
                  >
                    {fest.name}
                  </Text>
                  <Text
                    style={[styles.meta, { color: colors.textMuted }]}
                    numberOfLines={1}
                  >
                    {formatDateRange(fest.date, fest.endDate)} • {fest.campus}
                  </Text>
                </View>

                <TouchableOpacity
                  onPress={() => {
                    toggleFestivalFavorite(fest.id);
                    onNotify?.(`Removed "${fest.name}" from favorites`);
                  }}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  style={[
                    styles.heartBtn,
                    { backgroundColor: colors.dangerSoft },
                  ]}
                  accessibilityLabel={`Remove ${fest.name} from favorites`}
                >
                  <Ionicons name="heart" size={18} color={colors.danger} />
                </TouchableOpacity>
              </TouchableOpacity>
            );
          })}
        </View>
      )}
    </ModalSheet>
  );
};

const styles = StyleSheet.create({
  list: {
    gap: 10,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 16,
    padding: 10,
    gap: 11,
  },
  thumb: {
    width: 58,
    height: 58,
    borderRadius: 12,
  },
  body: {
    flex: 1,
    gap: 2,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  catBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
  },
  catText: {
    fontSize: 10,
    fontWeight: '700',
  },
  countdown: {
    fontSize: 10,
    fontWeight: '800',
  },
  name: {
    fontSize: 15,
    fontWeight: '800',
  },
  meta: {
    fontSize: 11,
  },
  heartBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
