import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, FlatList } from 'react-native';
import { TrophyBadge } from '../../src/components/ui/TrophyBadge';
import { FlagImage } from '../../src/components/ui/FlagImage';
import { useProgressStore } from '../../src/store/useProgressStore';
import { useAchievementsStore } from '../../src/store/useAchievementsStore';
import { COUNTRIES } from '../../src/data/countries';
import { REGIONS } from '../../src/types/country';
import { ALL_ACHIEVEMENTS } from '../../src/types/achievements';
import { Colors } from '../../src/constants/colors';
import { Spacing, Radius, Shadow } from '../../src/constants/layout';

export default function ProgressScreen() {
  const progressStore = useProgressStore();
  const achievementsStore = useAchievementsStore();

  const achievements = ALL_ACHIEVEMENTS.map((a) => achievementsStore.achievements[a.id] ?? { ...a, unlockedAt: null });
  const unlocked = achievements.filter((a) => a.unlockedAt);
  const locked = achievements.filter((a) => !a.unlockedAt);

  const weakCountries = progressStore.getWeakCountries(10).map((id) => COUNTRIES.find((c) => c.id === id)).filter(Boolean);

  const regionStats = REGIONS.map((r) => {
    const pct = progressStore.getMasteryByRegion(r.id);
    return { ...r, pct };
  });

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Header */}
        <Text style={styles.title}>ההתקדמות שלי</Text>

        {/* Overall stats */}
        <View style={[styles.statsGrid, Shadow.sm]}>
          <StatCell label="משחקים" value={progressStore.totalGamesPlayed} emoji="🎮" />
          <StatCell label="נכונות" value={progressStore.totalCorrectAnswers} emoji="✅" />
          <StatCell label="כוכבים" value={progressStore.totalStars} emoji="⭐" />
          <StatCell label="רצף ימים" value={progressStore.currentStreak} emoji="🔥" />
        </View>

        {/* Achievements */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🏆 הישגים ({unlocked.length}/{achievements.length})</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.trophyRow}>
            {unlocked.map((a) => <TrophyBadge key={a.id} achievement={a} size="small" />)}
            {locked.slice(0, 4).map((a) => <TrophyBadge key={a.id} achievement={a} size="small" />)}
          </ScrollView>
        </View>

        {/* Region mastery */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🌍 שליטה לפי יבשת</Text>
          {regionStats.map((r) => (
            <View key={r.id} style={styles.regionRow}>
              <Text style={styles.regionEmoji}>{r.emoji}</Text>
              <Text style={styles.regionName}>{r.nameHe}</Text>
              <View style={styles.regionBar}>
                <View style={[styles.regionFill, { width: `${r.pct}%` as any, backgroundColor: r.color }]} />
              </View>
              <Text style={[styles.regionPct, { color: r.color }]}>{r.pct}%</Text>
            </View>
          ))}
        </View>

        {/* Weak countries */}
        {weakCountries.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>📚 מדינות לחזרה</Text>
            {weakCountries.map((c) => c && (
              <View key={c.id} style={[styles.weakRow, Shadow.sm]}>
                <FlagImage countryId={c.id} size="small" />
                <View style={styles.weakInfo}>
                  <Text style={styles.weakName}>{c.nameHe}</Text>
                  <Text style={styles.weakCapital}>🏛 {c.capitalHe}</Text>
                </View>
                <View style={[styles.masteryBadge, { backgroundColor: getMasteryColor(progressStore.countryProgress[c.id]?.masteryLevel ?? 0) }]}>
                  <Text style={styles.masteryText}>{progressStore.countryProgress[c.id]?.masteryLevel ?? 0}/3</Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function StatCell({ label, value, emoji }: { label: string; value: number; emoji: string }) {
  return (
    <View style={styles.statCell}>
      <Text style={styles.statEmoji}>{emoji}</Text>
      <Text style={styles.statValue}>{value.toLocaleString()}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function getMasteryColor(level: number) {
  return [Colors.gray300, '#FF9800', '#4CAF50', Colors.primaryDark][level] ?? Colors.gray300;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.gray50 },
  scroll: { padding: Spacing.lg, gap: Spacing.xl, paddingBottom: 80 },
  title: { fontSize: 26, fontWeight: '900', color: Colors.gray900, textAlign: 'right' },
  statsGrid: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    padding: Spacing.md,
  },
  statCell: { flex: 1, alignItems: 'center', gap: 2 },
  statEmoji: { fontSize: 22 },
  statValue: { fontSize: 20, fontWeight: '800', color: Colors.primaryDark },
  statLabel: { fontSize: 11, color: Colors.gray600 },
  section: { gap: Spacing.md },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: Colors.gray800, textAlign: 'right' },
  trophyRow: { gap: Spacing.sm, paddingHorizontal: Spacing.xs },
  regionRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.white,
    padding: Spacing.md,
    borderRadius: Radius.lg,
    ...Shadow.sm,
  },
  regionEmoji: { fontSize: 22 },
  regionName: { width: 100, fontSize: 14, fontWeight: '600', color: Colors.gray900, textAlign: 'right' },
  regionBar: {
    flex: 1,
    height: 10,
    backgroundColor: Colors.gray200,
    borderRadius: Radius.round,
    overflow: 'hidden',
  },
  regionFill: { height: '100%', borderRadius: Radius.round },
  regionPct: { width: 36, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  weakRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.white,
    padding: Spacing.md,
    borderRadius: Radius.lg,
  },
  weakInfo: { flex: 1, alignItems: 'flex-end' },
  weakName: { fontSize: 16, fontWeight: '700', color: Colors.gray900 },
  weakCapital: { fontSize: 13, color: Colors.gray600 },
  masteryBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radius.round,
  },
  masteryText: { color: Colors.white, fontSize: 12, fontWeight: '700' },
});
