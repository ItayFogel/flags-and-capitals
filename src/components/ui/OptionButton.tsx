import React, { useEffect } from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  View,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Colors } from '../../constants/colors';
import { Radius, Spacing, Shadow } from '../../constants/layout';

export type OptionState = 'idle' | 'correct' | 'wrong' | 'reveal' | 'disabled';

const LETTERS = ['א', 'ב', 'ג', 'ד'];

interface Props {
  label: string;
  state: OptionState;
  onPress: () => void;
  index: number;
  disabled?: boolean;
}

export function OptionButton({ label, state, onPress, index, disabled }: Props) {
  const scale = useSharedValue(1);
  const translateX = useSharedValue(0);

  useEffect(() => {
    if (state === 'correct') {
      scale.value = withSequence(withSpring(1.06), withSpring(1));
    } else if (state === 'wrong') {
      translateX.value = withSequence(
        withTiming(-8, { duration: 60 }),
        withTiming(8, { duration: 60 }),
        withTiming(-6, { duration: 60 }),
        withTiming(6, { duration: 60 }),
        withTiming(0, { duration: 60 }),
      );
    }
  }, [state, scale, translateX]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { translateX: translateX.value }],
  }));

  const bg = {
    idle:     Colors.white,
    correct:  Colors.correctLight,
    wrong:    Colors.wrongLight,
    reveal:   '#E3F2FD',
    disabled: Colors.gray100,
  }[state];

  const border = {
    idle:     Colors.gray300,
    correct:  Colors.correct,
    wrong:    Colors.wrong,
    reveal:   Colors.primary,
    disabled: Colors.gray200,
  }[state];

  const textColor = {
    idle:     Colors.gray900,
    correct:  '#1B5E20',
    wrong:    '#B71C1C',
    reveal:   Colors.primaryDark,
    disabled: Colors.gray400,
  }[state];

  const icon = state === 'correct' ? '✓' : state === 'wrong' ? '✗' : null;

  return (
    <Animated.View style={[animStyle, styles.wrapper]}>
      <TouchableOpacity
        onPress={onPress}
        disabled={disabled || state !== 'idle'}
        activeOpacity={0.75}
        style={[
          styles.button,
          { backgroundColor: bg, borderColor: border },
          Shadow.sm,
        ]}
      >
        <View style={styles.row}>
          <View style={[styles.badge, { backgroundColor: border }]}>
            <Text style={styles.badgeText}>{LETTERS[index]}</Text>
          </View>
          <Text style={[styles.label, { color: textColor }]} numberOfLines={2}>
            {label}
          </Text>
          {icon && (
            <Text style={[styles.icon, { color: textColor }]}>{icon}</Text>
          )}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    margin: Spacing.xs,
  },
  button: {
    borderWidth: 2,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    minHeight: 64,
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  badge: {
    width: 28,
    height: 28,
    borderRadius: Radius.round,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: Colors.white,
    fontSize: 13,
    fontWeight: '700',
  },
  label: {
    flex: 1,
    fontSize: 17,
    fontWeight: '600',
    textAlign: 'right',
  },
  icon: {
    fontSize: 20,
    fontWeight: '700',
    marginLeft: Spacing.xs,
  },
});
