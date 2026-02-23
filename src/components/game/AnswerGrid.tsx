import React, { useState, useRef, useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { OptionButton, OptionState } from '../ui/OptionButton';
import type { Country } from '../../types/country';
import type { QuestionType } from '../../types/game';
import { GAME_CONFIG } from '../../constants/gameConfig';
import { Spacing } from '../../constants/layout';

interface Props {
  options: Country[];
  correctIndex: number;
  questionType: QuestionType;
  onAnswered: (isCorrect: boolean, responseTimeMs: number, selectedIndex: number) => void;
  disabled?: boolean;
}

export function AnswerGrid({ options, correctIndex, questionType, onAnswered, disabled }: Props) {
  const [states, setStates] = useState<OptionState[]>(['idle', 'idle', 'idle', 'idle']);
  const [answered, setAnswered] = useState(false);
  const startTimeRef = useRef(Date.now());

  // Reset on new question
  useEffect(() => {
    setStates(['idle', 'idle', 'idle', 'idle']);
    setAnswered(false);
    startTimeRef.current = Date.now();
  }, [options]);

  const handlePress = (index: number) => {
    if (answered || disabled) return;
    const responseTimeMs = Date.now() - startTimeRef.current;
    const isCorrect = index === correctIndex;
    setAnswered(true);

    setStates(options.map((_, i) => {
      if (i === index) return isCorrect ? 'correct' : 'wrong';
      if (i === correctIndex && !isCorrect) return 'reveal';
      return 'disabled';
    }));

    setTimeout(() => {
      onAnswered(isCorrect, responseTimeMs, index);
    }, GAME_CONFIG.ANSWER_FEEDBACK_DURATION_MS);
  };

  const getLabel = (country: Country) =>
    questionType === 'flag-to-country' ? country.nameHe : country.capitalHe;

  return (
    <View style={styles.grid}>
      <View style={styles.row}>
        {options.slice(0, 2).map((c, i) => (
          <OptionButton
            key={c.id}
            index={i}
            label={getLabel(c)}
            state={states[i]}
            onPress={() => handlePress(i)}
            disabled={disabled}
          />
        ))}
      </View>
      <View style={styles.row}>
        {options.slice(2, 4).map((c, i) => (
          <OptionButton
            key={c.id}
            index={i + 2}
            label={getLabel(c)}
            state={states[i + 2]}
            onPress={() => handlePress(i + 2)}
            disabled={disabled}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    gap: Spacing.xs,
    paddingHorizontal: Spacing.lg,
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
});
