import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { Colors } from '../../constants/colors';
import { Spacing, Radius } from '../../constants/layout';

interface Props {
  title: string;
  accentColor: string;
  current: number;
  total: number;
  score: number;
  onBack?: () => void;
}

export function GameHeader({ title, accentColor, current, total, score, onBack }: Props) {
  const progress = total > 0 ? current / total : 0;

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <TouchableOpacity
          onPress={onBack ?? (() => router.back())}
          style={styles.backBtn}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text style={styles.backText}>← חזור</Text>
        </TouchableOpacity>

        <Text style={styles.title}>{title}</Text>

        <View style={[styles.scoreBadge, { backgroundColor: accentColor }]}>
          <Text style={styles.scoreText}>{score}</Text>
        </View>
      </View>

      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressFill,
            { width: `${progress * 100}%`, backgroundColor: accentColor },
          ]}
        />
      </View>

      <Text style={styles.counter}>
        {current} / {total}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 8,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.sm,
    backgroundColor: Colors.white,
    gap: Spacing.xs,
  },
  topRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtn: {
    paddingVertical: 4,
  },
  backText: {
    fontSize: 16,
    color: Colors.primary,
    fontWeight: '600',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.gray900,
  },
  scoreBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.round,
    minWidth: 52,
    alignItems: 'center',
  },
  scoreText: {
    color: Colors.white,
    fontSize: 15,
    fontWeight: '800',
  },
  progressTrack: {
    height: 8,
    backgroundColor: Colors.gray200,
    borderRadius: Radius.round,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: Radius.round,
  },
  counter: {
    fontSize: 12,
    color: Colors.gray600,
    textAlign: 'center',
  },
});
