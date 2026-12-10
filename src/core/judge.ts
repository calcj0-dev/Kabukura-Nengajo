// タイプの判定（設計書 1.3・3章）。参照実装 sim/scoring.mjs と同じ結果にする（T-02）
// 答えごとの点をタイプに足し、一番高いタイプ。同点なら types の順で先のもの

import type { Answers, Question, SheepType, TypeId } from './types';

export type JudgeResult = { type: TypeId; score: Record<TypeId, number> };

export function judge(answers: Answers, questions: Question[], types: SheepType[]): JudgeResult {
  if (answers.length !== questions.length) throw new Error(`judge: expected ${questions.length} answers, got ${answers.length}`);
  const score: Record<TypeId, number> = Object.fromEntries(types.map((t) => [t.id, 0]));
  answers.forEach((a, i) => {
    const option = questions[i]?.options[a];
    if (!option) throw new Error(`judge: invalid answer ${a} for question ${i + 1}`);
    for (const [t, p] of Object.entries(option.points)) score[t] = (score[t] ?? 0) + p;
  });
  let best = types[0]!.id;
  for (const t of types) if (score[t.id]! > score[best]!) best = t.id;
  return { type: best, score };
}
