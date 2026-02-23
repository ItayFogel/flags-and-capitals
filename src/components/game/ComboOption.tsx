import React from 'react';
import { TouchableOpacity, View, Text, StyleSheet } from 'react-native';
import { FlagImage } from '../ui/FlagImage';
import type { Country } from '../../types/country';
import type { OptionState } from '../ui/OptionButton';
import { Colors } from '../../constants/colors';
import { Radius, Spacing, Shadow } from '../../constants/layout';

interface Props {
  country: Country;
  state: OptionState;
  onPress: () => void;
  index: number;
}

const LETTERS = ['א', 'ב', 'ג', 'ד'];

export function ComboOption({ country, state, onPress, index }: Props) {
  const bg = {
    idle:     Colors.white,
    correct:  Colors.correctLight,
    wrong:    Colors.wrongLight,
    reveal:   '#E3F2FD',
    disabled: Colors.gray50,
  }[state];

  const border = {
    idle:     Colors.gray300,
    correct:  Colors.correct,
    wrong:    Colors.wrong,
    reveal:   Colors.primary,
    disabled: Colors.gray200,
  }[state];

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={state !== 'idle'}
      activeOpacity={0.75}
      style={[styles.container, { backgroundColor: bg, borderColor: border }, Shadow.sm]}
    >
      <View style={[styles.badge, { backgroundColor: border }]}>
        <Text style={styles.badgeText}>{LETTERS[index]}</Text>
      </View>
      <FlagImage countryId={country.id} size="small" style={styles.flag} />
      <View style={styles.info}>
        <Text style={styles.name}>{country.nameHe}</Text>
        <Text style={styles.capital}>🏛 {country.capitalHe}</Text>
      </View>
      {(state === 'correct') && <Text style={styles.icon}>✓</Text>}
      {(state === 'wrong')   && <Text style={styles.iconWrong}>✗</Text>}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    borderWidth: 2,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    marginBottom: Spacing.sm,
    gap: Spacing.sm,
  },
  badge: {
    width: 26,
    height: 26,
    borderRadius: Radius.round,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { color: Colors.white, fontSize: 12, fontWeight: '700' },
  flag: { marginHorizontal: Spacing.xs },
  info: { flex: 1, alignItems: 'flex-end' },
  name: { fontSize: 16, fontWeight: '700', color: Colors.gray900 },
  capital: { fontSize: 13, color: Colors.gray600, marginTop: 2 },
  icon: { fontSize: 22, color: Colors.correct, fontWeight: '700' },
  iconWrong: { fontSize: 22, color: Colors.wrong, fontWeight: '700' },
});
