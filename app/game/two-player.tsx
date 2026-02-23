import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { TimerBar } from '../../src/components/ui/TimerBar';
import { FlagImage } from '../../src/components/ui/FlagImage';
import { AnswerGrid } from '../../src/components/game/AnswerGrid';
import { useGameStore } from '../../src/store/useGameStore';
import { useSettingsStore } from '../../src/store/useSettingsStore';
import { useProgressStore } from '../../src/store/useProgressStore';
import { generateMixedQuestions } from '../../src/hooks/useQuestionGenerator';
import type { Question } from '../../src/types/game';
import { Colors } from '../../src/constants/colors';
import { Spacing, Radius, Shadow } from '../../src/constants/layout';
import { GAME_CONFIG } from '../../src/constants/gameConfig';

type Phase = 'handoff' | 'playing' | 'roundEnd';

export default function TwoPlayerScreen() {
  const params = useLocalSearchParams<{ p1: string; p2: string; round: string; player: string }>();
  const p1Name   = params.p1 ?? 'שחקן 1';
  const p2Name   = params.p2 ?? 'שחקן 2';
  const round    = parseInt(params.round ?? '1', 10);
  const playerN  = parseInt(params.player ?? '1', 10) as 1 | 2;
  const playerName = playerN === 1 ? p1Name : p2Name;

  const settings = useSettingsStore();
  const progressStore = useProgressStore();
  const twoPlayerState = useGameStore((s) => s.twoPlayerState);

  const [phase, setPhase] = useState<Phase>('handoff');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [qIndex, setQIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const correctCountRef = useRef(0); // ref to avoid stale closure in timer
  const [timeLeft, setTimeLeft] = useState(GAME_CONFIG.TWO_PLAYER_ROUND_SECONDS);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startTimer = () => {
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current!);
          finishRound();
          return 0;
        }
        return t - 1;
      });
    }, 1000);
  };

  const finishRound = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    // Use ref instead of state to avoid stale closure from inside setInterval
    useGameStore.getState().updateTwoPlayerScore(playerN, correctCountRef.current);
    setPhase('roundEnd');
  };

  const handleStart = () => {
    const weakIds = progressStore.getWeakCountries(20);
    const qs = generateMixedQuestions(80, settings, weakIds) as Question[];
    setQuestions(qs);
    setQIndex(0);
    setCorrectCount(0);
    correctCountRef.current = 0;
    setTimeLeft(GAME_CONFIG.TWO_PLAYER_ROUND_SECONDS);
    setPhase('playing');
    startTimer();
  };

  const handleAnswer = (isCorrect: boolean) => {
    if (isCorrect) {
      const next = correctCountRef.current + 1;
      correctCountRef.current = next;
      setCorrectCount(next);
    }
    setQIndex((i) => i + 1);
  };

  const handleNext = () => {
    const tp = useGameStore.getState().twoPlayerState;
    if (!tp) return;

    if (playerN === 1) {
      // Player 1 done → Player 2's turn
      router.replace({
        pathname: '/game/two-player',
        params: { p1: p1Name, p2: p2Name, round: String(round), player: '2' },
      });
    } else {
      // Player 2 done → check if more rounds
      if (round < GAME_CONFIG.TWO_PLAYER_ROUNDS) {
        router.replace({
          pathname: '/game/two-player',
          params: { p1: p1Name, p2: p2Name, round: String(round + 1), player: '1' },
        });
      } else {
        // All rounds done
        router.replace({
          pathname: '/game/two-player-result',
          params: { p1: p1Name, p2: p2Name },
        });
      }
    }
  };

  const currentQ = questions[qIndex] as Question | undefined;
  const isFlag = currentQ?.type === 'flag-to-country';
  const otherName = playerN === 1 ? p2Name : p1Name;

  // ── Handoff screen ──────────────────────────────────────────
  if (phase === 'handoff') {
    return (
      <SafeAreaView style={[styles.safe, styles.handoffBg]}>
        <View style={styles.handoff}>
          <Text style={styles.handoffRound}>סיבוב {round} / {GAME_CONFIG.TWO_PLAYER_ROUNDS}</Text>
          <Text style={styles.handoffEmoji}>🎮</Text>
          <Text style={styles.handoffTitle}>תורו של</Text>
          <Text style={styles.handoffName}>{playerName}</Text>
          <Text style={styles.handoffInstruction}>מסור את המכשיר ל{playerName}</Text>
          <TouchableOpacity style={styles.startBtn} onPress={handleStart}>
            <Text style={styles.startBtnText}>מוכן! התחל ▶</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ── Round end screen ─────────────────────────────────────────
  if (phase === 'roundEnd') {
    const tp = useGameStore.getState().twoPlayerState;
    const p1Rounds = tp?.roundScores.player1 ?? [];
    const p2Rounds = tp?.roundScores.player2 ?? [];
    const p1Total = p1Rounds.reduce((a, b) => a + b, 0);
    const p2Total = p2Rounds.reduce((a, b) => a + b, 0);

    const roundsLeft = GAME_CONFIG.TWO_PLAYER_ROUNDS - round;
    const nextLabel = playerN === 1
      ? `המשך לתור של ${p2Name}`
      : roundsLeft > 0
        ? `המשך לסיבוב ${round + 1}`
        : 'ראה תוצאות סופיות';

    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.roundEndContent}>
          <Text style={styles.roundEndTitle}>📊 לאחר סיבוב {round}</Text>

          <View style={[styles.scoreTable, Shadow.md]}>
            <ScoreRow name={p1Name} rounds={p1Rounds} total={p1Total} isLeading={p1Total >= p2Total} />
            <View style={styles.divider} />
            <ScoreRow name={p2Name} rounds={p2Rounds} total={p2Total} isLeading={p2Total >= p1Total} />
          </View>

          {roundsLeft > 0 && (
            <Text style={styles.roundsLeft}>סיבובים שנותרו: {roundsLeft}</Text>
          )}

          <TouchableOpacity style={styles.startBtn} onPress={handleNext}>
            <Text style={styles.startBtnText}>{nextLabel} →</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ── Playing screen ────────────────────────────────────────────
  if (!currentQ) {
    finishRound();
    return null;
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.playHeader}>
        <Text style={styles.playerLabel}>🎮 {playerName}</Text>
        <Text style={styles.roundLabel}>סיבוב {round}/{GAME_CONFIG.TWO_PLAYER_ROUNDS}</Text>
        <View style={styles.liveCorrect}>
          <Text style={styles.liveCorrectText}>✓ {correctCount}</Text>
        </View>
      </View>

      <TimerBar timeLeft={timeLeft} totalSeconds={GAME_CONFIG.TWO_PLAYER_ROUND_SECONDS} />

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
          key={`tp-${qIndex}`}
          options={currentQ.options}
          correctIndex={currentQ.correctIndex}
          questionType={currentQ.type}
          onAnswered={(isCorrect) => handleAnswer(isCorrect)}
        />
      </View>
    </SafeAreaView>
  );
}

function ScoreRow({ name, rounds, total, isLeading }: { name: string; rounds: number[]; total: number; isLeading: boolean }) {
  return (
    <View style={styles.scoreRow}>
      <Text style={styles.playerName}>{isLeading ? '🥇 ' : '🥈 '}{name}</Text>
      <View style={styles.roundScores}>
        {rounds.map((s, i) => (
          <View key={i} style={styles.roundPill}>
            <Text style={styles.roundPillText}>{s}</Text>
          </View>
        ))}
      </View>
      <Text style={[styles.totalScore, { color: isLeading ? Colors.correct : Colors.gray600 }]}>
        {total}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  handoffBg: { backgroundColor: Colors.game5.bg },
  handoff: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.lg, padding: Spacing.xl },
  handoffRound: { fontSize: 16, color: Colors.gray600, fontWeight: '600' },
  handoffEmoji: { fontSize: 72 },
  handoffTitle: { fontSize: 22, color: Colors.gray700 },
  handoffName: { fontSize: 38, fontWeight: '900', color: Colors.game5.text },
  handoffInstruction: { fontSize: 16, color: Colors.gray600, textAlign: 'center' },
  startBtn: {
    backgroundColor: Colors.game5.accent,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.xxl,
    paddingVertical: Spacing.lg,
    marginTop: Spacing.lg,
  },
  startBtnText: { color: Colors.white, fontSize: 20, fontWeight: '800' },
  playHeader: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  playerLabel: { fontSize: 16, fontWeight: '700', color: Colors.game5.text },
  roundLabel: { fontSize: 14, color: Colors.gray600 },
  liveCorrect: { backgroundColor: Colors.correct, paddingHorizontal: Spacing.sm, borderRadius: Radius.round, paddingVertical: 2 },
  liveCorrectText: { color: Colors.white, fontWeight: '700' },
  content: { flex: 1, paddingTop: Spacing.md, gap: Spacing.md },
  flagArea: { alignItems: 'center' },
  countryCard: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.game5.bg,
    marginHorizontal: Spacing.lg,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
  },
  countryName: { fontSize: 28, fontWeight: '900', color: Colors.game5.text },
  question: { fontSize: 20, fontWeight: '700', textAlign: 'center', color: Colors.gray900, paddingHorizontal: Spacing.lg },
  roundEndContent: { flex: 1, padding: Spacing.xl, alignItems: 'center', gap: Spacing.xl, justifyContent: 'center' },
  roundEndTitle: { fontSize: 26, fontWeight: '800', color: Colors.gray900 },
  scoreTable: { backgroundColor: Colors.white, borderRadius: Radius.xl, padding: Spacing.lg, width: '100%', gap: Spacing.md },
  divider: { height: 1, backgroundColor: Colors.gray200 },
  scoreRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: Spacing.md },
  playerName: { flex: 1, fontSize: 18, fontWeight: '700', color: Colors.gray900, textAlign: 'right' },
  roundScores: { flexDirection: 'row-reverse', gap: Spacing.xs },
  roundPill: { backgroundColor: Colors.primaryLight, paddingHorizontal: Spacing.sm, paddingVertical: 2, borderRadius: Radius.round },
  roundPillText: { fontSize: 14, fontWeight: '700', color: Colors.primaryDark },
  totalScore: { fontSize: 22, fontWeight: '900', minWidth: 36, textAlign: 'center' },
  roundsLeft: { fontSize: 16, color: Colors.gray600 },
});
