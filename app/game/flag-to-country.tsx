import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView } from 'react-native';
import { router } from 'expo-router';
import { GameHeader } from '../../src/components/game/GameHeader';
import { AnswerGrid } from '../../src/components/game/AnswerGrid';
import { FeedbackOverlay } from '../../src/components/game/FeedbackOverlay';
import { FlagImage } from '../../src/components/ui/FlagImage';
import { AchievementToast } from '../../src/components/ui/AchievementToast';
import { useGameLogic } from '../../src/hooks/useGameLogic';
import { useGameStore } from '../../src/store/useGameStore';
import { useSettingsStore } from '../../src/store/useSettingsStore';
import { useProgressStore } from '../../src/store/useProgressStore';
import { useAchievementsStore } from '../../src/store/useAchievementsStore';
import { generateQuestions } from '../../src/hooks/useQuestionGenerator';
import type { Question } from '../../src/types/game';
import type { Country } from '../../src/types/country';
import { Colors } from '../../src/constants/colors';
import { Spacing } from '../../src/constants/layout';

export default function FlagToCountryScreen() {
  const settings = useSettingsStore();
  const progressStore = useProgressStore();
  const achievementsStore = useAchievementsStore();
  const { gameState, currentStreak } = useGameStore();
  const { startRound, submitAnswer, finishGame } = useGameLogic('flag-to-country');

  const [feedback, setFeedback] = useState<{ visible: boolean; isCorrect: boolean; correctCountry: Country; points: number } | null>(null);
  const [toastAchievement, setToastAchievement] = useState<null | ReturnType<typeof achievementsStore.achievements[keyof typeof achievementsStore.achievements]>>(null);

  useEffect(() => {
    const weakIds = progressStore.getWeakCountries(30);
    const questions = generateQuestions('flag-to-country', settings.questionsPerGame, settings, weakIds);
    startRound(questions);
  }, []);

  if (!gameState) return null;
  const questions = gameState.questions as Question[];
  const currentQ = questions[gameState.currentIndex];
  if (!currentQ) return null;

  const handleAnswered = (isCorrect: boolean, _ms: number, _idx: number) => {
    const { points } = submitAnswer(_idx);
    setFeedback({ visible: true, isCorrect, correctCountry: currentQ.subject, points });

    setTimeout(() => {
      setFeedback(null);
      if (gameState.currentIndex + 1 >= questions.length) {
        const result = finishGame();
        const newOnes = achievementsStore.newlyUnlocked;
        router.replace({ pathname: '/game/result', params: { resultId: result.id, mode: 'flag-to-country', score: result.score, correct: result.correctCount, total: result.totalQuestions, stars: result.stars } });
      } else {
        useGameStore.getState().nextQuestion();
      }
    }, 1000);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <GameHeader
        title="ראה דגל, נחש מדינה"
        accentColor={Colors.game1.accent}
        current={gameState.currentIndex + 1}
        total={questions.length}
        score={gameState.score}
      />

      <View style={styles.content}>
        <View style={styles.flagContainer}>
          <FlagImage countryId={currentQ.subject.id} size="large" />
        </View>

        <Text style={styles.question}>של איזו מדינה הדגל?</Text>

        <AnswerGrid
          options={currentQ.options}
          correctIndex={currentQ.correctIndex}
          questionType="flag-to-country"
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

      {toastAchievement && (
        <AchievementToast
          achievement={toastAchievement}
          onDismiss={() => setToastAchievement(null)}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  content: { flex: 1, paddingTop: Spacing.lg, gap: Spacing.lg },
  flagContainer: { alignItems: 'center', paddingHorizontal: Spacing.lg },
  question: {
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
    color: Colors.gray900,
    paddingHorizontal: Spacing.lg,
  },
});
