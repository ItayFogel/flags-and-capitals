import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useGameStore } from '../../src/store/useGameStore';
import { useProgressStore } from '../../src/store/useProgressStore';
import { useAchievementsStore } from '../../src/store/useAchievementsStore';
import type { GameResult } from '../../src/types/game';
import { Colors } from '../../src/constants/colors';
import { Spacing, Radius, Shadow } from '../../src/constants/layout';
import { GAME_CONFIG } from '../../src/constants/gameConfig';

export default function TwoPlayerResultScreen() {
  const params = useLocalSearchParams<{ p1: string; p2: string }>();
  const p1Name = params.p1 ?? 'שחקן 1';
  const p2Name = params.p2 ?? 'שחקן 2';

  const tp = useGameStore((s) => s.twoPlayerState);
  const progressStore = useProgressStore();
  const achievementsStore = useAchievementsStore();

  const p1Rounds = tp?.roundScores.player1 ?? [];
  const p2Rounds = tp?.roundScores.player2 ?? [];
  const p1Total = p1Rounds.reduce((a, b) => a + b, 0);
  const p2Total = p2Rounds.reduce((a, b) => a + b, 0);
  const isTie = p1Total === p2Total;
  const winnerName = p1Total > p2Total ? p1Name : p2Name;

  React.useEffect(() => {
    const totalRoundSeconds = GAME_CONFIG.TWO_PLAYER_ROUNDS * GAME_CONFIG.TWO_PLAYER_ROUND_SECONDS * 2;
    const totalCorrect = p1Total + p2Total;

    // Record the game in progress/modeStats so totalGamesPlayed and stats update
    const result: GameResult = {
      id: 'tp-' + Date.now(),
      mode: 'two-player',
      score: totalCorrect * 10,
      correctCount: totalCorrect,
      totalQuestions: totalCorrect, // best approximation without tracking total asked
      durationMs: totalRoundSeconds * 1000,
      date: Date.now(),
      stars: Math.max(p1Total, p2Total) >= 15 ? 3 : Math.max(p1Total, p2Total) >= 8 ? 2 : 1,
    };
    progressStore.addResult(result, false);
    progressStore.updateModeStats('two-player', result.score, 0, totalCorrect, totalCorrect);

    if (!isTie) {
      progressStore.addTwoPlayerWin();
    }
    achievementsStore.checkAndUnlock(progressStore as any);
  }, []);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {isTie ? (
          <>
            <Text style={styles.tieEmoji}>🤝</Text>
            <Text style={styles.resultTitle}>תיקו!</Text>
          </>
        ) : (
          <>
            <Text style={styles.winEmoji}>🏆</Text>
            <Text style={styles.resultTitle}>{winnerName} ניצח!</Text>
          </>
        )}

        {/* Rounds table */}
        <View style={[styles.table, Shadow.md]}>
          <View style={styles.tableHeader}>
            <Text style={styles.thPlayer}>שחקן</Text>
            {Array.from({ length: GAME_CONFIG.TWO_PLAYER_ROUNDS }, (_, i) => (
              <Text key={i} style={styles.thRound}>סיבוב {i + 1}</Text>
            ))}
            <Text style={styles.thTotal}>סה"כ</Text>
          </View>

          <PlayerRow
            name={p1Name}
            rounds={p1Rounds}
            total={p1Total}
            isWinner={!isTie && p1Total > p2Total}
          />
          <PlayerRow
            name={p2Name}
            rounds={p2Rounds}
            total={p2Total}
            isWinner={!isTie && p2Total > p1Total}
          />
        </View>

        <View style={styles.buttons}>
          <TouchableOpacity
            style={[styles.btn, styles.btnPrimary]}
            onPress={() =>
              router.replace({
                pathname: '/game/two-player',
                params: { p1: p1Name, p2: p2Name, round: '1', player: '1' },
              })
            }
          >
            <Text style={styles.btnTextPrimary}>שחק שוב</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.btn, styles.btnSecondary]}
            onPress={() => router.replace('/(tabs)/home')}
          >
            <Text style={styles.btnTextSecondary}>תפריט ראשי</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function PlayerRow({ name, rounds, total, isWinner }: { name: string; rounds: number[]; total: number; isWinner: boolean }) {
  return (
    <View style={[styles.playerRow, isWinner && styles.winnerRow]}>
      <Text style={styles.playerName} numberOfLines={1}>
        {isWinner ? '🥇 ' : '🥈 '}{name}
      </Text>
      {rounds.map((s, i) => (
        <Text key={i} style={styles.roundScore}>{s}</Text>
      ))}
      <Text style={[styles.totalScore, isWinner && { color: Colors.correct }]}>{total}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  scroll: { alignItems: 'center', padding: Spacing.xl, gap: Spacing.xl, paddingBottom: 60 },
  tieEmoji: { fontSize: 80 },
  winEmoji: { fontSize: 80 },
  resultTitle: { fontSize: 34, fontWeight: '900', color: Colors.gray900, textAlign: 'center' },
  table: {
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    padding: Spacing.md,
    width: '100%',
    borderWidth: 1,
    borderColor: Colors.gray200,
  },
  tableHeader: {
    flexDirection: 'row-reverse',
    paddingBottom: Spacing.sm,
    borderBottomWidth: 1,
    borderColor: Colors.gray200,
    marginBottom: Spacing.sm,
  },
  thPlayer: { flex: 2, fontSize: 13, fontWeight: '700', color: Colors.gray600, textAlign: 'right' },
  thRound: { flex: 1, fontSize: 13, fontWeight: '700', color: Colors.gray600, textAlign: 'center' },
  thTotal: { flex: 1, fontSize: 13, fontWeight: '700', color: Colors.gray600, textAlign: 'center' },
  playerRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
  },
  winnerRow: { backgroundColor: Colors.correctLight },
  playerName: { flex: 2, fontSize: 16, fontWeight: '700', color: Colors.gray900, textAlign: 'right', paddingRight: Spacing.xs },
  roundScore: { flex: 1, fontSize: 16, fontWeight: '600', textAlign: 'center', color: Colors.gray800 },
  totalScore: { flex: 1, fontSize: 20, fontWeight: '900', textAlign: 'center', color: Colors.gray900 },
  buttons: { gap: Spacing.md, width: '100%' },
  btn: { borderRadius: Radius.lg, padding: Spacing.lg, alignItems: 'center' },
  btnPrimary: { backgroundColor: Colors.game5.accent },
  btnSecondary: { borderWidth: 2, borderColor: Colors.game5.accent },
  btnTextPrimary: { color: Colors.white, fontSize: 18, fontWeight: '700' },
  btnTextSecondary: { color: Colors.game5.accent, fontSize: 18, fontWeight: '700' },
});
