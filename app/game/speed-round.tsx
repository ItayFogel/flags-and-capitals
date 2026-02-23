import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView } from 'react-native';
import { router } from 'expo-router';
import { TimerBar } from '../../src/components/ui/TimerBar';
import { FlagImage } from '../../src/components/ui/FlagImage';
import { AnswerGrid } from '../../src/components/game/AnswerGrid';
import { useSpeedRound } from '../../src/hooks/useSpeedRound';
import { useSettingsStore } from '../../src/store/useSettingsStore';
import { useProgressStore } from '../../src/store/useProgressStore';
import { useAchievementsStore } from '../../src/store/useAchievementsStore';
import type { Question } from '../../src/types/game';
import { Colors } from '../../src/constants/colors';
import { Spacing, Radius, Shadow } from '../../src/constants/layout';
import { GAME_CONFIG } from '../../src/constants/gameConfig';

export default function SpeedRoundScreen() {
  const settings = useSettingsStore();
  const progressStore = useProgressStore();
  const achievementsStore = useAchievementsStore();
  const weakIds = progressStore.getWeakCountries(30);
  const { state, start, answer } = useSpeedRound(settings, weakIds);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    start();
    setStarted(true);
  }, []);

  useEffect(() => {
    if (state.isFinished) {
      progressStore.updateSpeedBest(state.correctCount);
      progressStore.updateModeStats('speed-round', state.totalScore, state.streak, state.correctCount, state.currentIndex);
      achievementsStore.checkAndUnlock(progressStore as any);
      router.replace({
        pathname: '/game/result',
        params: {
          mode: 'speed-round',
          score: state.totalScore,
          correct: state.correctCount,
          total: state.currentIndex,
          stars: state.correctCount >= 20 ? 3 : state.correctCount >= 10 ? 2 : 1,
        },
      });
    }
  }, [state.isFinished]);

  if (!started || !state.questions.length) return null;
  const currentQ = state.questions[state.currentIndex] as Question;
  if (!currentQ) return null;

  const isFlag = currentQ.type === 'flag-to-country';

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>⚡ סיבוב מהירות</Text>
        <View style={styles.liveStats}>
          <Text style={styles.correct}>✓ {state.correctCount}</Text>
          <Text style={styles.wrong}>✗ {state.wrongCount}</Text>
          {state.streak >= 3 && (
            <Text style={styles.streak}>🔥 {state.streak}</Text>
          )}
        </View>
      </View>

      <TimerBar timeLeft={state.timeLeft} totalSeconds={GAME_CONFIG.SPEED_ROUND_SECONDS} />

      <View style={styles.content}>
        {isFlag ? (
          <View style={styles.flagArea}>
            <FlagImage countryId={currentQ.subject.id} size="large" />
          </View>
        ) : (
          <View style={[styles.countryCard, Shadow.sm]}>
            <FlagImage countryId={currentQ.subject.id} size="small" />
            <Text style={styles.countryName}>{currentQ.subject.nameHe}</Text>
          </View>
        )}

        <Text style={styles.question}>
          {isFlag ? 'של איזו מדינה הדגל?' : 'מה עיר הבירה?'}
        </Text>

        <AnswerGrid
          key={`${state.currentIndex}-${currentQ.id}`}
          options={currentQ.options}
          correctIndex={currentQ.correctIndex}
          questionType={currentQ.type}
          onAnswered={(_, __, idx) => answer(idx)}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  header: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  headerTitle: { fontSize: 20, fontWeight: '800', color: Colors.gray900 },
  liveStats: { flexDirection: 'row-reverse', gap: Spacing.sm },
  correct: { fontSize: 16, fontWeight: '700', color: Colors.correct },
  wrong:   { fontSize: 16, fontWeight: '700', color: Colors.wrong },
  streak:  { fontSize: 16, fontWeight: '700', color: '#FF6D00' },
  content: { flex: 1, paddingTop: Spacing.md, gap: Spacing.md },
  flagArea: { alignItems: 'center' },
  countryCard: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.game4.bg,
    marginHorizontal: Spacing.lg,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
  },
  countryName: { fontSize: 28, fontWeight: '900', color: Colors.game4.text },
  question: {
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
    color: Colors.gray900,
    paddingHorizontal: Spacing.lg,
  },
});
