import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { StarRating } from '../../src/components/ui/StarRating';
import { Colors } from '../../src/constants/colors';
import { Spacing, Radius, Shadow } from '../../src/constants/layout';

const MODE_LABELS: Record<string, string> = {
  'flag-to-country':    'ראה דגל, נחש מדינה',
  'country-to-capital': 'ראה מדינה, נחש בירה',
  'flag-combo':         'חיבור דגל + מדינה + בירה',
  'speed-round':        'סיבוב מהירות',
};

export default function ResultScreen() {
  const params = useLocalSearchParams<{ mode: string; score: string; correct: string; total: string; stars: string }>();
  const score   = parseInt(params.score ?? '0', 10);
  const correct = parseInt(params.correct ?? '0', 10);
  const total   = parseInt(params.total ?? '0', 10);
  const stars   = (parseInt(params.stars ?? '1', 10) as 1 | 2 | 3);
  const mode    = params.mode ?? 'flag-to-country';

  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
  const title =
    stars === 3 ? 'מדהים! 🏆' :
    stars === 2 ? 'כל הכבוד! 👍' :
                  'נסה שוב! 💪';

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>{title}</Text>

        <StarRating stars={stars} size={52} />

        <View style={[styles.scoreCard, Shadow.md]}>
          <Text style={styles.scoreLabel}>ניקוד</Text>
          <Text style={styles.scoreValue}>{score.toLocaleString()}</Text>
        </View>

        <View style={styles.statsRow}>
          <StatBox label="נכונות" value={correct} emoji="✅" color={Colors.correct} />
          <StatBox label="שגויות" value={total - correct} emoji="❌" color={Colors.wrong} />
          <StatBox label="אחוז" value={`${pct}%`} emoji="📊" color={Colors.primary} />
        </View>

        <Text style={styles.modeLabel}>{MODE_LABELS[mode]}</Text>

        <View style={styles.buttons}>
          <TouchableOpacity
            style={[styles.btn, styles.btnPrimary]}
            onPress={() => router.replace(`/game/${mode}`)}
          >
            <Text style={styles.btnTextPrimary}>שחק שוב</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.btn, styles.btnSecondary]}
            onPress={() => router.replace('/(tabs)/home')}
          >
            <Text style={styles.btnTextSecondary}>בחר משחק</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function StatBox({ label, value, emoji, color }: { label: string; value: string | number; emoji: string; color: string }) {
  return (
    <View style={[styles.statBox, Shadow.sm]}>
      <Text style={styles.statEmoji}>{emoji}</Text>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  scroll: {
    alignItems: 'center',
    padding: Spacing.xl,
    gap: Spacing.xl,
    paddingBottom: Spacing.xxxl,
  },
  title: { fontSize: 32, fontWeight: '900', color: Colors.gray900, textAlign: 'center' },
  scoreCard: {
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    alignItems: 'center',
    width: '80%',
  },
  scoreLabel: { fontSize: 16, color: Colors.gray600 },
  scoreValue: { fontSize: 52, fontWeight: '900', color: Colors.primaryDark },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    width: '100%',
    justifyContent: 'center',
  },
  statBox: {
    flex: 1,
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.gray200,
  },
  statEmoji: { fontSize: 24 },
  statValue: { fontSize: 22, fontWeight: '800' },
  statLabel: { fontSize: 12, color: Colors.gray600 },
  modeLabel: { fontSize: 14, color: Colors.gray600, textAlign: 'center' },
  buttons: { gap: Spacing.md, width: '100%' },
  btn: {
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    alignItems: 'center',
  },
  btnPrimary: { backgroundColor: Colors.primary },
  btnSecondary: { borderWidth: 2, borderColor: Colors.primary },
  btnTextPrimary: { fontSize: 18, fontWeight: '700', color: Colors.white },
  btnTextSecondary: { fontSize: 18, fontWeight: '700', color: Colors.primary },
});
