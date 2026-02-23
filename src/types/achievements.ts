export type AchievementId =
  | 'first_game'
  | 'games_10'
  | 'games_50'
  | 'correct_50'
  | 'correct_200'
  | 'correct_1000'
  | 'streak_5'
  | 'streak_10'
  | 'streak_20'
  | 'master_europe'
  | 'master_asia'
  | 'master_africa'
  | 'master_americas'
  | 'master_all'
  | 'obscure_10'
  | 'obscure_30'
  | 'speed_20'
  | 'two_player_winner'
  | 'two_player_10';

export type TrophyTier = 'bronze' | 'silver' | 'gold';

export interface Achievement {
  id: AchievementId;
  titleHe: string;
  descriptionHe: string;
  icon: string;
  tier: TrophyTier;
  unlockedAt: number | null;
}

export const ALL_ACHIEVEMENTS: Omit<Achievement, 'unlockedAt'>[] = [
  { id: 'first_game',        titleHe: 'המשחק הראשון!',      descriptionHe: 'שיחקת את המשחק הראשון שלך',              icon: '🎮', tier: 'bronze' },
  { id: 'games_10',          titleHe: 'שחקן מתחיל',         descriptionHe: 'שיחקת 10 משחקים',                        icon: '🎯', tier: 'bronze' },
  { id: 'games_50',          titleHe: 'שחקן מנוסה',         descriptionHe: 'שיחקת 50 משחקים',                        icon: '🏅', tier: 'silver' },
  { id: 'correct_50',        titleHe: 'מתחיל לדעת!',        descriptionHe: 'ענית נכון על 50 שאלות',                  icon: '✅', tier: 'bronze' },
  { id: 'correct_200',       titleHe: 'מכיר את העולם',      descriptionHe: 'ענית נכון על 200 שאלות',                 icon: '🌍', tier: 'silver' },
  { id: 'correct_1000',      titleHe: 'מומחה גיאוגרפיה!',  descriptionHe: 'ענית נכון על 1000 שאלות',                icon: '🧠', tier: 'gold'   },
  { id: 'streak_5',          titleHe: 'רצף מדהים!',         descriptionHe: 'ענית נכון על 5 שאלות ברצף',              icon: '🔥', tier: 'bronze' },
  { id: 'streak_10',         titleHe: 'על האש!',             descriptionHe: 'ענית נכון על 10 שאלות ברצף',             icon: '🔥🔥', tier: 'silver' },
  { id: 'streak_20',         titleHe: 'אש ואש!',             descriptionHe: 'ענית נכון על 20 שאלות ברצף',             icon: '🌋', tier: 'gold'   },
  { id: 'master_europe',     titleHe: 'אדון אירופה',         descriptionHe: 'שלטת ב-80% ממדינות אירופה',              icon: '🏰', tier: 'silver' },
  { id: 'master_asia',       titleHe: 'אדון אסיה',           descriptionHe: 'שלטת ב-80% ממדינות אסיה',                icon: '🐉', tier: 'silver' },
  { id: 'master_africa',     titleHe: 'אדון אפריקה',         descriptionHe: 'שלטת ב-80% ממדינות אפריקה',              icon: '🦁', tier: 'silver' },
  { id: 'master_americas',   titleHe: 'אדון אמריקה',         descriptionHe: 'שלטת ב-80% ממדינות אמריקה',              icon: '🦅', tier: 'silver' },
  { id: 'master_all',        titleHe: 'שליט העולם!',         descriptionHe: 'שלטת ב-80% מכל מדינות העולם',            icon: '👑', tier: 'gold'   },
  { id: 'obscure_10',        titleHe: 'מגלה נסתרות',         descriptionHe: 'ענית נכון על 10 מדינות נידחות',           icon: '🔍', tier: 'bronze' },
  { id: 'obscure_30',        titleHe: 'חוקר עולמות',         descriptionHe: 'ענית נכון על 30 מדינות נידחות',           icon: '🗺️', tier: 'gold'   },
  { id: 'speed_20',          titleHe: 'מהיר כברק!',          descriptionHe: 'ענית נכון על 20+ שאלות ב-30 שניות',      icon: '⚡', tier: 'gold'   },
  { id: 'two_player_winner', titleHe: 'אלוף הבית!',          descriptionHe: 'ניצחת במשחק שני שחקנים לראשונה',         icon: '🏆', tier: 'bronze' },
  { id: 'two_player_10',     titleHe: 'מלך הבית!',           descriptionHe: 'ניצחת 10 פעמים במשחק שני שחקנים',        icon: '👑', tier: 'silver' },
];
