import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withDelay,
  withSpring,
} from 'react-native-reanimated';
import { Colors } from '../../constants/colors';

interface Props {
  stars: 1 | 2 | 3;
  size?: number;
}

const STAR_FILLED = '⭐';
const STAR_EMPTY  = '☆';

export function StarRating({ stars, size = 48 }: Props) {
  const scales = [useSharedValue(0), useSharedValue(0), useSharedValue(0)];

  useEffect(() => {
    scales.forEach((s, i) => {
      if (i < stars) {
        s.value = withDelay(i * 250, withSpring(1, { damping: 8 }));
      }
    });
  }, [stars]);

  return (
    <View style={styles.row}>
      {scales.map((scale, i) => {
        const anim = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
        const isFilled = i < stars;
        return (
          <Animated.Text key={i} style={[{ fontSize: size }, anim]}>
            {isFilled ? STAR_FILLED : STAR_EMPTY}
          </Animated.Text>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
});
