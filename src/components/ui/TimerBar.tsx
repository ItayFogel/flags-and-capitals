import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  interpolateColor,
  Easing,
} from 'react-native-reanimated';
import { Colors } from '../../constants/colors';
import { Radius, Spacing } from '../../constants/layout';
import { GAME_CONFIG } from '../../constants/gameConfig';

interface Props {
  timeLeft: number;
  totalSeconds?: number;
  showNumber?: boolean;
}

export function TimerBar({
  timeLeft,
  totalSeconds = GAME_CONFIG.SPEED_ROUND_SECONDS,
  showNumber = true,
}: Props) {
  const progress = useSharedValue(1);

  useEffect(() => {
    progress.value = withTiming(timeLeft / totalSeconds, {
      duration: 1000,
      easing: Easing.linear,
    });
  }, [timeLeft, totalSeconds, progress]);

  const barStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%` as unknown as number,
    backgroundColor: interpolateColor(
      progress.value,
      [0, 0.25, 0.5, 1],
      ['#F44336', '#FF9800', '#FFC107', '#4CAF50'],
    ),
  }));

  const isLow = timeLeft <= 10;

  return (
    <View style={styles.container}>
      <View style={styles.track}>
        <Animated.View style={[styles.fill, barStyle]} />
      </View>
      {showNumber && (
        <Text style={[styles.number, isLow && styles.numberLow]}>
          {timeLeft}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.lg,
  },
  track: {
    flex: 1,
    height: 14,
    borderRadius: Radius.round,
    backgroundColor: Colors.gray200,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: Radius.round,
  },
  number: {
    width: 36,
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'center',
    color: Colors.gray800,
  },
  numberLow: {
    color: Colors.wrong,
  },
});
