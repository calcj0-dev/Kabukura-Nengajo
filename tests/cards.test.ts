// T-03 ふりかえりカード（設計書 1.4・7.1）：各答えで正しい文が出る
import { describe, expect, it } from 'vitest';
import { config } from '../src/data';
import { cardKeys, cardPeeks } from '../src/core/cards';
import { t } from '../src/i18n';

const texts = (answers: number[]) => cardKeys(answers, config).map((k) => t(k));

describe('T-03 ふりかえりカード', () => {
  it('3枚が、口座（1問目）・暴落（2問目）・口癖（6問目）の答えから出る', () => {
    expect(texts([0, 0, 0, 0, 0, 0, 0])).toEqual([
      '2026年、あなたは口座を推定 365回以上 見ました。数えたひつじより多い',
      '暴落の日、あなたは売った。その後、株価はなぜか元気になったらしい',
      '今年いちばん口にした言葉は「ガチホ」。握力は年間ランキング上位です',
    ]);
    expect(texts([3, 2, 1, 1, 1, 3, 1])).toEqual([
      '2026年、あなたは口座を推定 3回 見ました。うち1回はパスワードを忘れていました',
      '暴落の日、あなたは寝ていた。これが今年のベストプレー',
      '今年いちばん口にした言葉は「今が買い時」。あなたの中で、買い時は推定48回来ました',
    ]);
  });

  it('ほかの問（3・4・5・7問目）の答えではカードは変わらない', () => {
    expect(texts([1, 1, 0, 0, 0, 2, 0])).toEqual(texts([1, 1, 3, 3, 3, 2, 3]));
  });

  it('どの答えでも、キーのままではなく文が出る', () => {
    for (let a = 0; a < 4; a++) {
      for (const [i, s] of texts([a, a, 0, 0, 0, a, 0]).entries()) {
        expect(s, `card ${i + 1}, option ${a}`).not.toMatch(/^cards\./);
      }
    }
  });

  it('のぞくひつじの小物が答えに合わせて変わる（設定 cards[].peek）', () => {
    expect(cardPeeks([0, 0, 0, 0, 0, 0, 0], config)).toEqual(['sleepless', 'panic', 'gachiho']);
    expect(cardPeeks([2, 3, 0, 0, 0, 3, 0], config)).toEqual(['none', 'lost', 'wolf']);
  });
});
