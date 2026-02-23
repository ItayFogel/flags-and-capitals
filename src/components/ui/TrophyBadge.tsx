import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import type { Achievement } from '../../types/achievements';
import { Colors } from '../../constants/colors';
import { Radius, Spacing, Shadow } from '../../constants/layout';

interface Props {
  achievement: Achievement;
  size?: 'small' | 'large';
}

export function TrophyBadge({ achievement, size = 'large' }: Props) {
  const isSmall = size === 'small';
  const isUnlocked = !!achievement.unlockedAt;

  const tierColor = {
    bronze: Colors.trophyBronze,
    silver: Colors.trophySilver,
    gold:   Colors.trophyGold,
  }[achievement.tier];

  return (
    <View style={[styles.container, isSmall && styles.containerSmall, Shadow.sm]}>
      <View
        style={[
          styles.badge,
          isSmall ? styles.badgeSmall : styles.badgeLarge,
          { backgroundColor: isUnlocked ? tierColor : Colors.gray300 },
        ]}
      >
        <Text style={isSmall ? styles.iconSmall : styles.iconLarge}>
          {isUnlocked ? achievement.icon : '🔒'}
        </Text>
      </View>
      {!isSmall && (
        <>
          <Text style={[styles.title, !isUnlocked && styles.locked]} numberOfLines={2}>
            {achievement.titleHe}
          </Text>
          <Text style={[styles.desc, !isUnlocked && styles.locked]} numberOfLines={3}>
            {achievement.descriptionHe}
          </Text>
          <View style={[styles.tierBadge, { backgroundColor: isUnlocked ? tierColor : Colors.gray300 }]}>
            <Text style={styles.tierText}>
              {achievement.tier === 'bronze' ? 'ברונזה' : achievement.tier === 'silver' ? 'כסף' : 'זהב'}
            </Text>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.sm,
    alignItems: 'center',
    width: 110,
  },
  containerSmall: { width: 60, padding: Spacing.xs },
  badge: { borderRadius: Radius.round, alignItems: 'center', justifyContent: 'center' },
  badgeLarge: { width: 60, height: 60, marginBottom: Spacing.xs },
  badgeSmall: { width: 44, height: 44 },
  iconLarge: { fontSize: 30 },
  iconSmall: { fontSize: 22 },
  title: { fontSize: 13, fontWeight: '700', textAlign: 'center', color: Colors.gray900 },
  desc: { fontSize: 11, textAlign: 'center', color: Colors.gray600, marginTop: 2 },
  locked: { color: Colors.gray400 },
  tierBadge: {
    marginTop: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radius.round,
  },
  tierText: { fontSize: 10, color: Colors.white, fontWeight: '700' },
});
