import React, { useState } from 'react';
import { View, StyleSheet, ActivityIndicator, Text } from 'react-native';
import { Image } from 'expo-image';
import { getFlagUrl } from '../../utils/flagUrl';
import { Colors } from '../../constants/colors';
import { Radius, Shadow } from '../../constants/layout';

type FlagSize = 'small' | 'medium' | 'large';

const SIZE_MAP: Record<FlagSize, { width: number; height: number; fontSize: number }> = {
  small:  { width: 60,  height: 40,  fontSize: 10 },
  medium: { width: 120, height: 80,  fontSize: 14 },
  large:  { width: 260, height: 174, fontSize: 18 },
};

interface Props {
  countryId: string;
  countryName?: string;
  size?: FlagSize;
  style?: object;
}

export function FlagImage({ countryId, countryName, size = 'medium', style }: Props) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const dims = SIZE_MAP[size];

  return (
    <View
      style={[
        styles.container,
        { width: dims.width, height: dims.height },
        Shadow.md,
        style,
      ]}
    >
      {loading && !error && (
        <View style={[styles.skeleton, { width: dims.width, height: dims.height }]}>
          <ActivityIndicator size="small" color={Colors.gray400} />
        </View>
      )}
      {error ? (
        <View style={[styles.errorBox, { width: dims.width, height: dims.height }]}>
          <Text style={{ fontSize: dims.fontSize, color: Colors.gray600 }}>
            {countryName ?? countryId.toUpperCase()}
          </Text>
        </View>
      ) : (
        <Image
          source={{ uri: getFlagUrl(countryId, size === 'large' ? 'w320' : 'w160') }}
          style={{ width: dims.width, height: dims.height, borderRadius: Radius.sm }}
          contentFit="cover"
          onLoadStart={() => setLoading(true)}
          onLoad={() => setLoading(false)}
          onError={() => { setLoading(false); setError(true); }}
          cachePolicy="memory-disk"
          transition={150}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: Radius.sm,
    overflow: 'hidden',
    backgroundColor: Colors.gray100,
  },
  skeleton: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.gray100,
  },
  errorBox: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.gray200,
    borderRadius: Radius.sm,
  },
});
