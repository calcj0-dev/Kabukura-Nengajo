// ふりかえりカード（設計書 1.4・3章）：cards[i].fromQuestion の答えの id で、文言のキーを作る

import type { Answers, Config } from './types';

/** 3枚のカードの文言キー（例：cards.card1.q1_check_0） */
/** 3枚のカードの、のぞくひつじの小物（タイプの id。none は小物なし） */
export function cardPeeks(answers: Answers, config: Pick<Config, 'questions' | 'cards'>): string[] {
  return config.cards.map((card) => {
    const qi = config.questions.findIndex((q) => q.id === card.fromQuestion);
    const option = config.questions[qi]?.options[answers[qi] ?? -1];
    return (option && card.peek[option.id]) || 'none';
  });
}

export function cardKeys(answers: Answers, config: Pick<Config, 'questions' | 'cards'>): string[] {
  return config.cards.map((card) => {
    const qi = config.questions.findIndex((q) => q.id === card.fromQuestion);
    const option = config.questions[qi]?.options[answers[qi] ?? -1];
    if (!option) throw new Error(`cardKeys: no answer for ${card.fromQuestion}`);
    return `cards.${card.id}.${option.id}`;
  });
}
