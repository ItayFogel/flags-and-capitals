export type RegionId =
  | 'europe'
  | 'asia'
  | 'africa'
  | 'north-america'
  | 'south-america'
  | 'oceania'
  | 'middle-east';

export interface Country {
  id: string;
  nameHe: string;
  capitalHe: string;
  region: RegionId;
  difficulty: 1 | 2 | 3;
  confusionGroup?: string;
}

export interface Region {
  id: RegionId;
  nameHe: string;
  emoji: string;
  color: string;
}

export const REGIONS: Region[] = [
  { id: 'europe',        nameHe: 'אירופה',        emoji: '🌍', color: '#3F51B5' },
  { id: 'asia',          nameHe: 'אסיה',           emoji: '🌏', color: '#F44336' },
  { id: 'africa',        nameHe: 'אפריקה',         emoji: '🌍', color: '#FF9800' },
  { id: 'north-america', nameHe: 'אמריקה הצפונית', emoji: '🌎', color: '#4CAF50' },
  { id: 'south-america', nameHe: 'אמריקה הדרומית', emoji: '🌎', color: '#009688' },
  { id: 'oceania',       nameHe: 'אוקיאניה',       emoji: '🌏', color: '#00BCD4' },
  { id: 'middle-east',   nameHe: 'המזרח התיכון',   emoji: '🌍', color: '#9C27B0' },
];
