import { COUNTRIES, COUNTRIES_BY_ID } from '../data/countries';
import { CONFUSION_GROUPS } from '../data/confusionGroups';
import type { Country } from '../types/country';
import type { Question, ComboQuestion, QuestionType } from '../types/game';
import type { AppSettings } from '../types/progress';
import { shuffle, pickRandom } from '../utils/shuffle';

function buildPool(settings: Pick<AppSettings, 'selectedRegion' | 'difficulty'>): Country[] {
  let pool = [...COUNTRIES];
  if (settings.selectedRegion !== 'all') {
    pool = pool.filter((c) => c.region === settings.selectedRegion);
  }
  if (settings.difficulty === 'easy') {
    pool = pool.filter((c) => c.difficulty === 1);
  } else if (settings.difficulty === 'hard') {
    pool = pool.filter((c) => c.difficulty >= 2);
  }
  return pool.length >= 4 ? pool : COUNTRIES;
}

function buildDistractors(subject: Country, pool: Country[], count = 3): Country[] {
  const result: Country[] = [];

  // Priority 1: same confusionGroup
  if (subject.confusionGroup) {
    const groupIds = CONFUSION_GROUPS[subject.confusionGroup] ?? [];
    const groupCandidates = pool.filter(
      (c) => c.id !== subject.id && groupIds.includes(c.id),
    );
    result.push(...pickRandom(groupCandidates, Math.min(count, groupCandidates.length)));
  }

  if (result.length >= count) return result.slice(0, count);

  // Priority 2: same region
  const regionCandidates = pool.filter(
    (c) => c.id !== subject.id && c.region === subject.region && !result.some((r) => r.id === c.id),
  );
  result.push(...pickRandom(regionCandidates, count - result.length));

  if (result.length >= count) return result.slice(0, count);

  // Priority 3: anything else
  const remaining = pool.filter(
    (c) => c.id !== subject.id && !result.some((r) => r.id === c.id),
  );
  result.push(...pickRandom(remaining, count - result.length));

  return result.slice(0, count);
}

export function generateQuestions(
  type: QuestionType,
  count: number,
  settings: Pick<AppSettings, 'selectedRegion' | 'difficulty'>,
  weakIds: string[] = [],
): Question[] {
  const pool = buildPool(settings);
  const priorityCount = Math.min(Math.floor(count * 0.75), weakIds.length);
  const weakPool = weakIds
    .map((id) => COUNTRIES_BY_ID[id])
    .filter((c): c is Country => !!c && pool.some((p) => p.id === c.id));
  const prioritySubjects = pickRandom(weakPool, priorityCount);
  const usedIds = new Set(prioritySubjects.map((c) => c.id));
  const randomPool = pool.filter((c) => !usedIds.has(c.id));
  const randomSubjects = pickRandom(randomPool, count - prioritySubjects.length);
  const subjects = shuffle([...prioritySubjects, ...randomSubjects]);

  return subjects.map((subject, i) => {
    const distractors = buildDistractors(subject, pool);
    const options = shuffle([subject, ...distractors]);
    return {
      id: 'q-' + i + '-' + subject.id + '-' + Date.now(),
      type,
      subject,
      options,
      correctIndex: options.findIndex((o) => o.id === subject.id),
    };
  });
}

export function generateComboQuestions(
  count: number,
  settings: Pick<AppSettings, 'selectedRegion' | 'difficulty'>,
  weakIds: string[] = [],
): ComboQuestion[] {
  const pool = buildPool(settings);
  const priorityCount = Math.min(Math.floor(count * 0.75), weakIds.length);
  const weakPool = weakIds
    .map((id) => COUNTRIES_BY_ID[id])
    .filter((c): c is Country => !!c && pool.some((p) => p.id === c.id));
  const prioritySubjects = pickRandom(weakPool, priorityCount);
  const usedIds = new Set(prioritySubjects.map((c) => c.id));
  const randomPool = pool.filter((c) => !usedIds.has(c.id));
  const randomSubjects = pickRandom(randomPool, count - prioritySubjects.length);
  const subjects = shuffle([...prioritySubjects, ...randomSubjects]);

  return subjects.map((subject, i) => {
    const distractors = buildDistractors(subject, pool);
    const allOptions = shuffle([subject, ...distractors]);
    return {
      id: 'combo-' + i + '-' + subject.id + '-' + Date.now(),
      flag: subject,
      options: allOptions.map((c) => ({ country: c, isCorrect: c.id === subject.id })),
    };
  });
}

export function generateMixedQuestions(
  count: number,
  settings: Pick<AppSettings, 'selectedRegion' | 'difficulty'>,
  weakIds: string[] = [],
): Question[] {
  const half = Math.floor(count / 2);
  const flagQs    = generateQuestions('flag-to-country',    half,          settings, weakIds);
  const capitalQs = generateQuestions('country-to-capital', count - half,  settings, weakIds);
  return shuffle([...flagQs, ...capitalQs]);
}
