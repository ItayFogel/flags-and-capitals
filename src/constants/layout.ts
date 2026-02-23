import { Platform } from 'react-native';

export const Spacing = {
  xs:   4,
  sm:   8,
  md:   12,
  lg:   16,
  xl:   24,
  xxl:  32,
  xxxl: 48,
};

export const Radius = {
  sm:    8,
  md:    12,
  lg:    16,
  xl:    24,
  round: 999,
};

export const Shadow = {
  sm: Platform.select({
    ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 4 },
    android: { elevation: 2 },
    default: {},
  })!,
  md: Platform.select({
    ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.12, shadowRadius: 8 },
    android: { elevation: 4 },
    default: {},
  })!,
  lg: Platform.select({
    ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.18, shadowRadius: 16 },
    android: { elevation: 8 },
    default: {},
  })!,
};

export const FlagSize = {
  small:  { width: 60,  height: 40  },
  medium: { width: 120, height: 80  },
  large:  { width: 240, height: 160 },
};
