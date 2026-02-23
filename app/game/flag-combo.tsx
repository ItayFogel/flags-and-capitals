import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView } from 'react-native';
import { router } from 'expo-router';
import { GameHeader } from '../../src/components/game/GameHeader';
import { ComboOption } from '../../src/components/game/ComboOption';
import { FeedbackOverlay } from '../../src/components/game/FeedbackOverlay';
import { FlagImage } from '../../src/components/ui/FlagImage';
import { useGameLogic } from '../../src/hooks/useGameLogic';
import { useGameStore } from '../../src/store/useGameStore';
import { useSettingsStore } from '../../src/store/useSettingsStore';
import { useProgressStore } from '../../src/store/useProgressStore';
import { useAchievementsStore } from '../../src/store/useAchievementsStore';
import { generateComboQuestions } from '../../src/hooks/useQuestionGenerator';
import type { ComboQuestion } from '../../src/types/game';
import type { OptionState } from '../../src/components/ui/OptionButton';
import { calculatePoints } from '../../src/utils/scoring';
import { Colors } from '../../src/constants/colors';
import { Spacing } from '../../src/constants/layout';
import { GAME_CONFIG } from '../../src/constants/gameConfig';

export default function FlagComboScreen() {
  const settings = useSettingsStore();
  const progressStore = useProgressStore();
  const achievementsStore = useAchievementsStore();
  const { gameState, currentStreak } = useGameStore();
  const { startRound, finishGame } = useGameLogic('flag-combo');

  const [optionStates, setOptionStates] = useState<OptionState[]>(['idle','idle','idle','idle']);
  const [answered, setAnswered] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const startTimeRef = React.useRef(Date.now());

  const initQuestion = () => {
    setOptionStates(['idle','idle','idle','idle']);
    setAnswered(false);
    setShowFeedback(false);
    startTimeRef.current = Date.now();
  };

  useEffect(() => {
    const weakIds = progressStore.getWeakCountries(30);
    const questions = generateComboQuestions(settings.questionsPerGame, settings, weakIds);
    startRound(questions);
    initQuestion();
  }, []);

  if (!gameState) return null;
  const questions = gameState.questions as ComboQuestion[];
  const currentQ = questions[gameState.currentIndex];
  if (!currentQ) return null;

  const handleSelect = (index: number) => {
    if (answered) return;
    const responseTimeMs = Date.now() - startTimeRef.current;
    const correct = currentQ.options[index].isCorrect;
    setAnswered(true);
    setIsCorrect(correct);

    setOptionStates(currentQ.options.map((opt, i) => {
      if (i === index) return correct ? 'correct' : 'wrong';
      if (opt.isCorrect && !correct) return 'reveal';
      return 'disabled';
    }));

    const points = calculatePoints(correct, responseTimeMs, currentStreak);
    progressStore.recordAnswer(currentQ.flag.id, correct, currentQ.flag.difficulty === 3);
    useGameStore.getState().submitAnswer({
      questionId: currentQ.id,
      countryId: currentQ.flag.id,
      isCorrect: correct,
      responseTimeMs,
      pointsAwarded: points,
    });

    setShowFeedback(true);
    setTimeout(() => {
      setShowFeedback(false);
      if (gameState.currentIndex + 1 >= questions.length) {
        const result = finishGame();
        router.replace({ pathname: '/game/result', params: { resultId: result.id, mode: 'flag-combo', score: result.score, correct: result.correctCount, total: result.totalQuestions, stars: result.stars } });
      } else {
        useGameStore.getState().nextQuestion();
        initQuestion();
      }
    }, 1000);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <GameHeader
        title="חיבור דגל + מדינה + בירה"
        accentColor={Colors.game3.accent}
        current={gameState.currentIndex + 1}
        total={questions.length}
        score={gameState.score}
      />

      <View style={styles.content}>
        <View style={styles.flagArea}>
          <FlagImage countryId={currentQ.flag.id} size="large" />
        </View>

        <Text style={styles.question}>בחר את הצירוף הנכון:</Text>

        <View style={styles.options}>
          {currentQ.options.map((opt, i) => (
            <ComboOption
              key={opt.country.id}
              country={opt.country}
              state={optionStates[i]}
              onPress={() => handleSelect(i)}
              index={i}
            />
          ))}
        </View>
      </View>

      {showFeedback && (
        <FeedbackOverlay
          visible={showFeedback}
          isCorrect={isCorrect}
          correctCountry={currentQ.flag}
          streak={currentStreak}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  content: { flex: 1, paddingTop: Spacing.md, gap: Spacing.md },
  flagArea: { alignItems: 'center' },
  question: {
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
    color: Colors.gray900,
    paddingHorizontal: Spacing.lg,
  },
  options: { paddingHorizontal: Spacing.lg },
});
