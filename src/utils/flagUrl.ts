export type FlagImageSize = 'w40' | 'w80' | 'w160' | 'w320';

export function getFlagUrl(isoCode: string, size: FlagImageSize = 'w160'): string {
  return `https://flagcdn.com/${size}/${isoCode.toLowerCase()}.png`;
}
