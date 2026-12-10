// T-02 判定（設計書 1.3・7.1）：全16,384通りが sim/validate_result.md の「2.」と同じ。代表的な答え（「3.」）
import { describe, expect, it } from 'vitest';
import { config } from '../src/data';
import { judge } from '../src/core/judge';
// 参照実装（sim/scoring.mjs。型なし）
import { allAnswers, judge as refJudge } from '../sim/scoring.mjs';

const { questions, types } = config;
const all = (): number[][] => [...(allAnswers(7, 4) as Iterable<number[]>)];

describe('T-02 判定', () => {
  it('全16,384通りで参照実装と同じタイプ・同じ点になる', () => {
    const answers = all();
    expect(answers).toHaveLength(16384);
    for (const a of answers) expect(judge(a, questions, types)).toEqual(refJudge(a, questions, types));
  });

  it('タイプの数が validate_result.md の表と同じ', () => {
    const count: Record<string, number> = {};
    for (const a of all()) {
      const t = judge(a, questions, types).type;
      count[t] = (count[t] ?? 0) + 1;
    }
    expect(count).toEqual({
      sleepless: 1750,
      gachiho: 2332,
      herd: 2502,
      panic: 1810,
      wolf: 1800,
      sheared: 2051,
      early: 1717,
      lost: 2422,
    });
  });

  it('代表的な答えが、ねらったタイプになる', () => {
    expect(judge([0, 1, 0, 0, 0, 3, 0], questions, types).type).toBe('sleepless');
    expect(judge([3, 2, 3, 1, 0, 0, 3], questions, types).type).toBe('gachiho');
    expect(judge([0, 0, 2, 0, 2, 1, 2], questions, types).type).toBe('panic');
    expect(judge([3, 3, 3, 3, 1, 3, 3], questions, types).type).toBe('lost');
  });

  it('同点なら types の順で先のタイプ', () => {
    const qs = [{ id: 'q', options: [{ id: 'o', points: { herd: 2, gachiho: 2 } }] }];
    expect(judge([0], qs, types).type).toBe('gachiho');
  });

  it('答えの数や番号がおかしいと止まる', () => {
    expect(() => judge([0, 0], questions, types)).toThrow();
    expect(() => judge([0, 0, 0, 0, 0, 0, 4], questions, types)).toThrow();
  });
});
