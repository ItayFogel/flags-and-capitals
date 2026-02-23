import React from 'react';
import { TouchableOpacity, View, Text, StyleSheet } from 'react-native';
import { Colors } from '../../constants/colors';
import { Radius, Shadow, Spacing } from '../../constants/layout';

interface Props {
  title: string;
  subtitle: string;
  emoji: string;
  accentColor: string;
  bgColor: string;
  bestScore?: number;
  onPress: () => void;
}

export function GameCard({ title, subtitle, emoji, accentColor, bgColor, bestScore, onPress }: Props) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.82}
      style={[styles.card, { backgroundColor: bgColor, borderColor: accentColor }, Shadow.md]}
    >
      <Text style={styles.emoji}>{emoji}</Text>
      <Text style={[styles.title, { color: accentColor }]}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
      {bestScore != null && bestScore > 0 && (
        <View style={[styles.best, { backgroundColor: accentColor }]}>
          <Text style={styles.bestText}>שיא: {bestScore}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderWidth: 2,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    alignItems: 'center',
    gap: Spacing.xs,
    minHeight: 140,
    justifyContent: 'center',
  },
  emoji: { fontSize: 40 },
  title: { fontSize: 16, fontWeight: '800', textAlign: 'center' },
  subtitle: { fontSize: 12, color: Colors.gray600, textAlign: 'center' },
  best: {
    marginTop: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radius.round,
  },
  bestText: { fontSize: 11, color: Colors.white, fontWeight: '700' },
});
