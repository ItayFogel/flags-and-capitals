import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withSpring,
} from 'react-native-reanimated';
import type { Achievement } from '../../types/achievements';
import { Colors } from '../../constants/colors';
import { Radius, Shadow, Spacing } from '../../constants/layout';

interface Props {
  achievement: Achievement;
  onDismiss: () => void;
}

export function AchievementToast({ achievement, onDismiss }: Props) {
  const translateY = useSharedValue(-120);
  const opacity = useSharedValue(0);

  const tierColor = {
    bronze: Colors.trophyBronze,
    silver: Colors.trophySilver,
    gold:   Colors.trophyGold,
  }[achievement.tier];

  useEffect(() => {
    translateY.value = withSpring(0, { damping: 12 });
    opacity.value = withTiming(1, { duration: 300 });
    opacity.value = withDelay(3000, withTiming(0, { duration: 400 }));
    const t = setTimeout(onDismiss, 3500);
    return () => clearTimeout(t);
  }, [translateY, opacity, onDismiss]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={[styles.container, animStyle, Shadow.lg]}>
      <View style={[styles.badge, { backgroundColor: tierColor }]}>
        <Text style={styles.icon}>{achievement.icon}</Text>
      </View>
      <View style={styles.text}>
        <Text style={styles.title}>{achievement.titleHe}</Text>
        <Text style={styles.desc}>{achievement.descriptionHe}</Text>
      </View>
      <Text style={[styles.new, { color: tierColor }]}>חדש!</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 60,
    left: Spacing.lg,
    right: Spacing.lg,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    padding: Spacing.md,
    gap: Spacing.sm,
    zIndex: 999,
  },
  badge: {
    width: 48,
    height: 48,
    borderRadius: Radius.round,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: { fontSize: 24 },
  text: { flex: 1, alignItems: 'flex-end' },
  title: { fontSize: 16, fontWeight: '700', color: Colors.gray900, textAlign: 'right' },
  desc: { fontSize: 12, color: Colors.gray600, textAlign: 'right', marginTop: 2 },
  new: { fontSize: 13, fontWeight: '800' },
});
