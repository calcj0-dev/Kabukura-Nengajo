// 抱負の自由入力（2026-12-11 オーナー決定）：15字まで、空白・改行を整える。年賀状に入る
import { describe, expect, it } from 'vitest';
import { config } from '../src/data';
import { normalizeResolution } from '../src/core/resolution';
import { nengajoTexts } from '../src/share/nengajo';

const max = config.customResolution.maxLength;

describe('抱負の自由入力', () => {
  it('上限は15字', () => {
    expect(max).toBe(15);
  });

  it('15字を超えた分は切る', () => {
    expect(normalizeResolution('あいうえおかきくけこさしすせそたちつ', max)).toBe('あいうえおかきくけこさしすせそ');
  });

  it('改行や続く空白を1つにまとめ、前後の空白を外す', () => {
    expect(normalizeResolution('  握力を\n\n 鍛える  ', max)).toBe('握力を 鍛える');
    expect(normalizeResolution('   ', max)).toBe('');
  });

  it('絵文字や組み合わせ文字も1字と数える', () => {
    expect(normalizeResolution('👨‍👩‍👧'.repeat(20), max)).toBe('👨‍👩‍👧'.repeat(15));
  });

  it('書いた言葉が年賀状の抱負に入る。空なら選んだ抱負', () => {
    expect(nengajoTexts({ type: 'gachiho', resolution: 'r_grip', customText: '配当で焼肉' }).resolution).toBe('今年の抱負：配当で焼肉');
    expect(nengajoTexts({ type: 'gachiho', resolution: 'r_grip', customText: '' }).resolution).toBe('今年の抱負：握力を鍛える');
  });
});
