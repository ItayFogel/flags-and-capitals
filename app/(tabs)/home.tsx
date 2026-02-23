import React, { useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView,
  TextInput, Modal, TouchableOpacity,
} from 'react-native';
import { router } from 'expo-router';
import { GameCard } from '../../src/components/home/GameCard';
import { StatsRow } from '../../src/components/home/StatsRow';
import { useProgressStore } from '../../src/store/useProgressStore';
import { useGameStore } from '../../src/store/useGameStore';
import { GAME_CONFIG } from '../../src/constants/gameConfig';
import { Colors } from '../../src/constants/colors';
import { Spacing, Radius, Shadow } from '../../src/constants/layout';

const GAMES = [
  {
    key: 'flag-to-country',
    title: 'ראה דגל',
    subtitle: 'נחש את שם המדינה',
    emoji: '🚩',
    accentColor: Colors.game1.accent,
    bgColor: Colors.game1.bg,
  },
  {
    key: 'country-to-capital',
    title: 'ראה מדינה',
    subtitle: 'נחש את עיר הבירה',
    emoji: '🏛',
    accentColor: Colors.game2.accent,
    bgColor: Colors.game2.bg,
  },
  {
    key: 'flag-combo',
    title: 'חיבור',
    subtitle: 'דגל + מדינה + בירה',
    emoji: '🔗',
    accentColor: Colors.game3.accent,
    bgColor: Colors.game3.bg,
  },
  {
    key: 'speed-round',
    title: 'מהירות',
    subtitle: '30 שניות כמה שאפשר',
    emoji: '⚡',
    accentColor: Colors.game4.accent,
    bgColor: Colors.game4.bg,
  },
];

export default function HomeScreen() {
  const progressStore = useProgressStore();
  const [showTwoPlayerSetup, setShowTwoPlayerSetup] = useState(false);
  const [p1Name, setP1Name] = useState('');
  const [p2Name, setP2Name] = useState('');

  const startTwoPlayer = () => {
    const name1 = p1Name.trim() || 'שחקן 1';
    const name2 = p2Name.trim() || 'שחקן 2';
    setShowTwoPlayerSetup(false);

    useGameStore.getState().startTwoPlayer({
      player1Name: name1,
      player2Name: name2,
      currentRound: 1,
      currentPlayer: 1,
      roundScores: { player1: [], player2: [] },
      isFinished: false,
    });

    router.push({
      pathname: '/game/two-player',
      params: { p1: name1, p2: name2, round: '1', player: '1' },
    });
  };

  const modeStats = progressStore.modeStats;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerEmoji}>🌍</Text>
          <Text style={styles.headerTitle}>דגלים וערי בירה</Text>
          <Text style={styles.headerSub}>למד את העולם בצורה מהנה!</Text>
        </View>

        {/* Stats */}
        <StatsRow items={[
          { label: 'כוכבים', value: progressStore.totalStars, emoji: '⭐' },
          { label: 'משחקים', value: progressStore.totalGamesPlayed, emoji: '🎮' },
          { label: 'רצף', value: progressStore.currentStreak, emoji: '🔥' },
        ]} />

        {/* Game cards 2x2 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>משחקי יחיד</Text>
          <View style={styles.cardRow}>
            {GAMES.slice(0, 2).map((g) => (
              <GameCard
                key={g.key}
                {...g}
                bestScore={modeStats[g.key as keyof typeof modeStats]?.bestScore}
                onPress={() => router.push(`/game/${g.key}` as any)}
              />
            ))}
          </View>
          <View style={styles.cardRow}>
            {GAMES.slice(2, 4).map((g) => (
              <GameCard
                key={g.key}
                {...g}
                bestScore={modeStats[g.key as keyof typeof modeStats]?.bestScore}
                onPress={() => router.push(`/game/${g.key}` as any)}
              />
            ))}
          </View>
        </View>

        {/* Two player */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>משחק רב-שחקנים</Text>
          <TouchableOpacity
            style={[styles.twoPlayerCard, Shadow.md]}
            onPress={() => setShowTwoPlayerSetup(true)}
            activeOpacity={0.82}
          >
            <Text style={styles.twoPlayerEmoji}>🤝</Text>
            <View style={styles.twoPlayerText}>
              <Text style={styles.twoPlayerTitle}>שני שחקנים</Text>
              <Text style={styles.twoPlayerSub}>
                {GAME_CONFIG.TWO_PLAYER_ROUNDS} סיבובים × {GAME_CONFIG.TWO_PLAYER_ROUND_SECONDS} שניות
              </Text>
            </View>
            <Text style={styles.twoPlayerArrow}>←</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Two player setup modal */}
      <Modal visible={showTwoPlayerSetup} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, Shadow.lg]}>
            <Text style={styles.modalTitle}>הזן שמות שחקנים</Text>

            <TextInput
              style={styles.input}
              placeholder="שם שחקן 1"
              placeholderTextColor={Colors.gray400}
              value={p1Name}
              onChangeText={setP1Name}
              textAlign="right"
            />
            <TextInput
              style={styles.input}
              placeholder="שם שחקן 2"
              placeholderTextColor={Colors.gray400}
              value={p2Name}
              onChangeText={setP2Name}
              textAlign="right"
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity style={[styles.btn, styles.btnPrimary]} onPress={startTwoPlayer}>
                <Text style={styles.btnTextWhite}>התחל משחק!</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.btn, styles.btnOutline]} onPress={() => setShowTwoPlayerSetup(false)}>
                <Text style={styles.btnTextPrimary}>ביטול</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.gray50 },
  scroll: { padding: Spacing.lg, gap: Spacing.xl, paddingBottom: 80 },
  header: { alignItems: 'center', gap: Spacing.xs },
  headerEmoji: { fontSize: 56 },
  headerTitle: { fontSize: 28, fontWeight: '900', color: Colors.gray900 },
  headerSub: { fontSize: 14, color: Colors.gray600 },
  section: { gap: Spacing.md },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: Colors.gray800, textAlign: 'right' },
  cardRow: { flexDirection: 'row', gap: Spacing.md },
  twoPlayerCard: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: Colors.game5.bg,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    borderWidth: 2,
    borderColor: Colors.game5.accent,
    gap: Spacing.md,
  },
  twoPlayerEmoji: { fontSize: 40 },
  twoPlayerText: { flex: 1 },
  twoPlayerTitle: { fontSize: 20, fontWeight: '800', color: Colors.game5.text },
  twoPlayerSub: { fontSize: 13, color: Colors.gray600 },
  twoPlayerArrow: { fontSize: 20, color: Colors.game5.accent, fontWeight: '700' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalCard: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: Radius.xl * 1.5,
    borderTopRightRadius: Radius.xl * 1.5,
    padding: Spacing.xl,
    gap: Spacing.lg,
  },
  modalTitle: { fontSize: 22, fontWeight: '800', textAlign: 'center', color: Colors.gray900 },
  input: {
    borderWidth: 2,
    borderColor: Colors.gray300,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    fontSize: 16,
    color: Colors.gray900,
  },
  modalButtons: { gap: Spacing.sm },
  btn: { borderRadius: Radius.lg, padding: Spacing.md, alignItems: 'center' },
  btnPrimary: { backgroundColor: Colors.game5.accent },
  btnOutline: { borderWidth: 2, borderColor: Colors.gray300 },
  btnTextWhite: { color: Colors.white, fontSize: 17, fontWeight: '700' },
  btnTextPrimary: { color: Colors.gray700, fontSize: 17, fontWeight: '600' },
});
