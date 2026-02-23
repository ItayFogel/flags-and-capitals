import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView } from 'react-native';
import { router } from 'expo-router';
import { GameHeader } from '../../src/components/game/GameHeader';
import { AnswerGrid } from '../../src/components/game/AnswerGrid';
import { FeedbackOverlay } from '../../src/components/game/FeedbackOverlay';
import { FlagImage } from '../../src/components/ui/FlagImage';
import { useGameLogic } from '../../src/hooks/useGameLogic';
import { useGameStore } from '../../src/store/useGameStore';
import { useSettingsStore } from '../../src/store/useSettingsStore';
import { useProgressStore } from '../../src/store/useProgressStore';
import { useAchievementsStore } from '../../src/store/useAchievementsStore';
import { generateQuestions } from '../../src/hooks/useQuestionGenerator';
import type { Question } from '../../src/types/game';
import type { Country } from '../../src/types/country';
import { Colors } from '../../src/constants/colors';
import { Spacing, Radius, Shadow } from '../../src/constants/layout';

export default function CountryToCapitalScreen() {
  const settings = useSettingsStore();
  const progressStore = useProgressStore();
  const achievementsStore = useAchievementsStore();
  const { gameState, currentStreak } = useGameStore();
  const { startRound, submitAnswer, finishGame } = useGameLogic('country-to-capital');

  const [feedback, setFeedback] = useState<{ visible: boolean; isCorrect: boolean; correctCountry: Country; points: number } | null>(null);

  useEffect(() => {
    const weakIds = progressStore.getWeakCountries(30);
    const questions = generateQuestions('country-to-capital', settings.questionsPerGame, settings, weakIds);
    startRound(questions);
  }, []);

  if (!gameState) return null;
  const questions = gameState.questions as Question[];
  const currentQ = questions[gameState.currentIndex];
  if (!currentQ) return null;

  const handleAnswered = (isCorrect: boolean, _ms: number, idx: number) => {
    const { points } = submitAnswer(idx);
    setFeedback({ visible: true, isCorrect, correctCountry: currentQ.subject, points });

    setTimeout(() => {
      setFeedback(null);
      if (gameState.currentIndex + 1 >= questions.length) {
        const result = finishGame();
        router.replace({ pathname: '/game/result', params: { resultId: result.id, mode: 'country-to-capital', score: result.score, correct: result.correctCount, total: result.totalQuestions, stars: result.stars } });
      } else {
        useGameStore.getState().nextQuestion();
      }
    }, 1000);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <GameHeader
        title="ראה מדינה, נחש בירה"
        accentColor={Colors.game2.accent}
        current={gameState.currentIndex + 1}
        total={questions.length}
        score={gameState.score}
      />

      <View style={styles.content}>
        <View style={styles.countryCard}>
          <FlagImage countryId={currentQ.subject.id} size="medium" />
          <Text style={styles.countryName}>{currentQ.subject.nameHe}</Text>
        </View>

        <Text style={styles.question}>מה עיר הבירה?</Text>

        <AnswerGrid
          options={currentQ.options}
          correctIndex={currentQ.correctIndex}
          questionType="country-to-capital"
          onAnswered={handleAnswered}
        />
      </View>

      {feedback && (
        <FeedbackOverlay
          visible={feedback.visible}
          isCorrect={feedback.isCorrect}
          correctCountry={feedback.correctCountry}
          points={feedback.points}
          streak={currentStreak}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  content: { flex: 1, paddingTop: Spacing.lg, gap: Spacing.lg },
  countryCard: {
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.game2.bg,
    marginHorizontal: Spacing.lg,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    ...Shadow.sm,
  },
  countryName: {
    fontSize: 34,
    fontWeight: '900',
    color: Colors.game2.text,
    textAlign: 'center',
  },
  question: {
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
    color: Colors.gray900,
    paddingHorizontal: Spacing.lg,
  },
});
