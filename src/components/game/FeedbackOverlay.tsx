import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
} from 'react-native-reanimated';
import { FlagImage } from '../ui/FlagImage';
import type { Country } from '../../types/country';
import { Colors } from '../../constants/colors';
import { Radius, Spacing } from '../../constants/layout';

interface Props {
  visible: boolean;
  isCorrect: boolean;
  correctCountry: Country;
  points?: number;
  streak?: number;
}

export function FeedbackOverlay({ visible, isCorrect, correctCountry, points, streak }: Props) {
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.8);

  useEffect(() => {
    if (visible) {
      opacity.value = withTiming(1, { duration: 180 });
      scale.value = withSpring(1, { damping: 12 });
    } else {
      opacity.value = withTiming(0, { duration: 200 });
      scale.value = withTiming(0.8, { duration: 150 });
    }
  }, [visible, opacity, scale]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  if (!visible) return null;

  const bg = isCorrect ? Colors.correctLight : Colors.wrongLight;
  const border = isCorrect ? Colors.correct : Colors.wrong;
  const emoji = isCorrect ? '🎉' : '❌';
  const title = isCorrect ? 'נכון!' : 'לא נכון...';

  return (
    <Animated.View style={[styles.container, animStyle]}>
      <View style={[styles.card, { backgroundColor: bg, borderColor: border }]}>
        <Text style={styles.emoji}>{emoji}</Text>
        <Text style={[styles.title, { color: border }]}>{title}</Text>

        {!isCorrect && (
          <View style={styles.answerRow}>
            <FlagImage countryId={correctCountry.id} size="small" />
            <View style={styles.answerText}>
              <Text style={styles.answerLabel}>התשובה הנכונה:</Text>
              <Text style={styles.countryName}>{correctCountry.nameHe}</Text>
              <Text style={styles.capital}>{correctCountry.capitalHe}</Text>
            </View>
          </View>
        )}

        {isCorrect && points != null && (
          <Text style={styles.points}>+{points} נקודות</Text>
        )}

        {isCorrect && streak != null && streak >= 3 && (
          <Text style={styles.streak}>🔥 {streak} ברצף!</Text>
        )}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 120,
    left: Spacing.xl,
    right: Spacing.xl,
    alignItems: 'center',
    zIndex: 50,
  },
  card: {
    borderWidth: 2,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    alignItems: 'center',
    width: '100%',
    gap: Spacing.sm,
  },
  emoji: { fontSize: 36 },
  title: { fontSize: 22, fontWeight: '800' },
  answerRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: Spacing.md,
    marginTop: Spacing.xs,
  },
  answerText: { alignItems: 'flex-end' },
  answerLabel: { fontSize: 12, color: Colors.gray600 },
  countryName: { fontSize: 18, fontWeight: '700', color: Colors.gray900 },
  capital: { fontSize: 14, color: Colors.gray600 },
  points: { fontSize: 20, fontWeight: '800', color: Colors.correct },
  streak: { fontSize: 18, fontWeight: '700', color: '#FF6D00' },
});
