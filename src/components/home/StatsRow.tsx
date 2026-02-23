import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../../constants/colors';
import { Spacing, Radius } from '../../constants/layout';

interface StatItem {
  label: string;
  value: string | number;
  emoji: string;
}

interface Props {
  items: StatItem[];
}

export function StatsRow({ items }: Props) {
  return (
    <View style={styles.row}>
      {items.map((item, i) => (
        <View key={i} style={styles.item}>
          <Text style={styles.emoji}>{item.emoji}</Text>
          <Text style={styles.value}>{item.value}</Text>
          <Text style={styles.label}>{item.label}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.sm,
    marginHorizontal: Spacing.lg,
  },
  item: { alignItems: 'center', gap: 2 },
  emoji: { fontSize: 22 },
  value: { fontSize: 18, fontWeight: '800', color: Colors.primaryDark },
  label: { fontSize: 11, color: Colors.gray600 },
});
