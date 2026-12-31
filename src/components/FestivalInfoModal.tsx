import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CATEGORY_GUIDES, FestivalGuide } from '../festivalInfoData';
import { usePlaniva } from '../store';
import { FESTIVAL_CATEGORY_META } from '../theme';
import { FESTIVAL_CATEGORIES, FestivalCategory } from '../types';
import { ModalSheet } from './ModalSheet';

interface FestivalInfoModalProps {
  visible: boolean;
  initialCategory?: FestivalCategory;
  festivalName?: string;
  onClose: () => void;
}

export const FestivalInfoModal: React.FC<FestivalInfoModalProps> = ({
  visible,
  initialCategory,
  festivalName,
  onClose,
}) => {
  const { state, colors, activeFestival } = usePlaniva();
  const [selectedCategory, setSelectedCategory] = useState<FestivalCategory>(
    initialCategory ?? activeFestival.category
  );

  useEffect(() => {
    if (visible) {
      setSelectedCategory(initialCategory ?? activeFestival.category);
    }
  }, [visible, initialCategory, activeFestival.category]);

  const guide: FestivalGuide = CATEGORY_GUIDES[selectedCategory];
  const meta = FESTIVAL_CATEGORY_META[selectedCategory];
  const softBg = state.themeMode === 'dark' ? meta.bgDark : meta.bgLight;
  const headingTitle =
    festivalName && selectedCategory === (initialCategory ?? activeFestival.category)
      ? `${festivalName} Guide`
      : guide.title;

  return (
    <ModalSheet
      visible={visible}
      title="Festival Information"
      subtitle="History, importance, traditions & celebration details"
      onClose={onClose}
    >
      {/* Category Switcher Pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.pillRow}
      >
        {FESTIVAL_CATEGORIES.map((cat) => {
          const active = cat === selectedCategory;
          const cMeta = FESTIVAL_CATEGORY_META[cat];
          return (
            <TouchableOpacity
              key={cat}
              activeOpacity={0.82}
              onPress={() => setSelectedCategory(cat)}
              style={[
                styles.catPill,
                {
                  backgroundColor: active ? cMeta.color : colors.surfaceAlt,
                  borderColor: active ? cMeta.color : colors.border,
                },
              ]}
            >
              <Ionicons
                name={
                  cMeta.icon as React.ComponentProps<typeof Ionicons>['name']
                }
                size={13}
                color={active ? '#FFFFFF' : cMeta.color}
              />
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: '700',
                  color: active ? '#FFFFFF' : colors.textMuted,
                }}
              >
                {cat}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Feature Header Card */}
      <View style={[styles.heroBanner, { backgroundColor: meta.color }]}>
        <View style={styles.heroBubble} />
        <View style={styles.heroTop}>
          <View style={styles.heroIconBox}>
            <Ionicons
              name={meta.icon as React.ComponentProps<typeof Ionicons>['name']}
              size={22}
              color="#FFFFFF"
            />
          </View>
          <View style={styles.heroTag}>
            <Text style={styles.heroTagText}>{selectedCategory}</Text>
          </View>
        </View>
        <Text style={styles.heroTitle}>{headingTitle}</Text>
        <Text style={styles.heroSub}>{guide.subtitle}</Text>
      </View>

      {/* History Section */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
        ]}
      >
        <View style={styles.sectionHead}>
          <View style={[styles.iconChip, { backgroundColor: softBg }]}>
            <Ionicons name="book-outline" size={16} color={meta.color} />
          </View>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            History & Origins
          </Text>
        </View>
        <Text style={[styles.bodyText, { color: colors.textMuted }]}>
          {guide.history}
        </Text>
      </View>

      {/* Importance Section */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
        ]}
      >
        <View style={styles.sectionHead}>
          <View style={[styles.iconChip, { backgroundColor: softBg }]}>
            <Ionicons name="heart-outline" size={16} color={meta.color} />
          </View>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Importance & Meaning
          </Text>
        </View>
        <Text style={[styles.bodyText, { color: colors.textMuted }]}>
          {guide.importance}
        </Text>
      </View>

      {/* Traditions Section */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
        ]}
      >
        <View style={styles.sectionHead}>
          <View style={[styles.iconChip, { backgroundColor: softBg }]}>
            <Ionicons name="sparkles-outline" size={16} color={meta.color} />
          </View>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Key Traditions
          </Text>
        </View>
        <View style={styles.traditionList}>
          {guide.traditions.map((item, idx) => (
            <View key={idx} style={styles.traditionRow}>
              <View
                style={[styles.bulletDot, { backgroundColor: meta.color }]}
              />
              <Text style={[styles.traditionText, { color: colors.textMuted }]}>
                {item}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {/* Celebration Details Grid */}
      <View style={styles.detailsWrap}>
        <Text style={[styles.detailsHeading, { color: colors.text }]}>
          Celebration Details
        </Text>
        <View style={styles.gridRow}>
          <DetailTile
            icon="time-outline"
            title="Timing"
            text={guide.celebration.timing}
            color={meta.color}
            colors={colors}
          />
          <DetailTile
            icon="shirt-outline"
            title="Attire & Decor"
            text={guide.celebration.attireAndDecor}
            color={meta.color}
            colors={colors}
          />
        </View>
        <View style={styles.gridRow}>
          <DetailTile
            icon="restaurant-outline"
            title="Signature Foods"
            text={guide.celebration.signatureFoods}
            color={meta.color}
            colors={colors}
          />
          <DetailTile
            icon="musical-notes-outline"
            title="Activities"
            text={guide.celebration.activities}
            color={meta.color}
            colors={colors}
          />
        </View>
      </View>

      {/* Fun Fact */}
      <View style={[styles.factBox, { backgroundColor: softBg }]}>
        <Ionicons name="bulb-outline" size={18} color={meta.color} />
        <View style={styles.factContent}>
          <Text style={[styles.factLabel, { color: meta.color }]}>
            Did you know?
          </Text>
          <Text style={[styles.factText, { color: colors.text }]}>
            {guide.funFact}
          </Text>
        </View>
      </View>
    </ModalSheet>
  );
};

interface DetailTileProps {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  title: string;
  text: string;
  color: string;
  colors: ReturnType<typeof usePlaniva>['colors'];
}

const DetailTile: React.FC<DetailTileProps> = ({
  icon,
  title,
  text,
  color,
  colors,
}) => (
  <View
    style={[
      styles.detailTile,
      { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
    ]}
  >
    <View style={styles.detailTileHead}>
      <Ionicons name={icon} size={14} color={color} />
      <Text style={[styles.detailTileTitle, { color: colors.text }]}>
        {title}
      </Text>
    </View>
    <Text style={[styles.detailTileText, { color: colors.textMuted }]}>
      {text}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  pillRow: {
    gap: 8,
    paddingBottom: 2,
  },
  catPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  heroBanner: {
    borderRadius: 20,
    padding: 16,
    overflow: 'hidden',
    position: 'relative',
    gap: 6,
  },
  heroBubble: {
    position: 'absolute',
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: 'rgba(255,255,255,0.14)',
    top: -35,
    right: -25,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  heroIconBox: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTag: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  heroTagText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
  },
  heroSub: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 13,
  },
  sectionCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
    gap: 8,
  },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconChip: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
  },
  bodyText: {
    fontSize: 13,
    lineHeight: 20,
  },
  traditionList: {
    gap: 7,
  },
  traditionRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
  },
  bulletDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    marginTop: 6,
  },
  traditionText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
  },
  detailsWrap: {
    gap: 8,
  },
  detailsHeading: {
    fontSize: 14,
    fontWeight: '800',
  },
  gridRow: {
    flexDirection: 'row',
    gap: 8,
  },
  detailTile: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    gap: 5,
  },
  detailTileHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  detailTileTitle: {
    fontSize: 12,
    fontWeight: '800',
  },
  detailTileText: {
    fontSize: 11,
    lineHeight: 16,
  },
  factBox: {
    borderRadius: 16,
    padding: 13,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  factContent: {
    flex: 1,
    gap: 2,
  },
  factLabel: {
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  factText: {
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '500',
  },
});
