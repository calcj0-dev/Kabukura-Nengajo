// T-01 データの検査（設計書 4章・7.1）：sim/validate.mjs の「1.」と同じ。壊したデータで止まる
import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { assertValid, config, messagesByLocale, validateData } from '../src/data';
import type { Config } from '../src/core/types';
import type { MessageTree } from '../src/i18n/lookup';

const ja = messagesByLocale.ja;
const clone = <T>(x: T): T => structuredClone(x);
type Msg = Record<string, Record<string, Record<string, string>>>;

describe('T-01 データの検査', () => {
  it('今のデータはすべて通る', () => {
    expect(validateData(config, ja)).toEqual([]);
  });

  it('選択肢が3つの問があると止まる', () => {
    const c = clone(config);
    c.questions[2]!.options.pop();
    expect(() => assertValid(c, ja)).toThrow(/4 options/);
  });

  it('点のタイプが存在しないと止まる', () => {
    const c = clone(config);
    c.questions[0]!.options[0]!.points = { unicorn: 3 };
    expect(() => assertValid(c, ja)).toThrow(/unknown type unicorn/);
  });

  it('カードの文が足りないと止まる', () => {
    const m = clone(ja) as unknown as Msg;
    delete m.cards!.card2!.q2_crash_3;
    expect(() => assertValid(config, m as unknown as MessageTree)).toThrow(/cards\.card2\.q2_crash_3 missing/);
  });

  it('質問の文・タイプの名前・抱負の文が足りないと止まる', () => {
    const m = clone(ja) as unknown as Msg;
    delete m.questions!.q5_result!.text;
    delete (m.typeLines as unknown as Record<string, string>).wolf;
    delete (m.resolutions as unknown as Record<string, string>).r_nisa;
    const errors = validateData(config, m as unknown as MessageTree);
    expect(errors).toContain('questions.q5_result.text missing');
    expect(errors).toContain('types.wolf: name or line missing');
    expect(errors).toContain('resolutions.r_nisa missing');
  });

  it('大きさ・名前の入力・音・まとめサイトのリンクが違うと止まる', () => {
    const c = clone(config) as Config;
    c.cardSizes.postcard.h = 1700;
    c.nameInput = true;
    c.sounds.enabledByDefault = true;
    c.links.portal = 'https://example.com/';
    const errors = validateData(c, ja);
    expect(errors).toHaveLength(4);
  });

  it('文言に元のサービスの名前があると止まる', () => {
    const m = clone(ja) as unknown as Msg;
    (m.start as unknown as Record<string, string>).sub = 'Your 2026 Wrapped';
    expect(validateData(config, m as unknown as MessageTree)).toContain('messages must not contain Spotify / Wrapped');
  });

  it('のぞくひつじの小物が存在しないタイプだと止まる', () => {
    const c = clone(config);
    c.cards[0]!.peek.q1_check_2 = 'unicorn';
    expect(() => assertValid(c, ja)).toThrow(/cards\.card1\.peek\.q1_check_2/);
  });

  it('タイプごとのひつじの絵と基本の絵が public/ にある', () => {
    for (const art of [...config.types.map((t) => t.art), config.art.base]) {
      expect(existsSync(new URL(`../public/${art}`, import.meta.url)), art).toBe(true);
    }
    expect(new Set(config.types.map((t) => t.art)).size).toBe(8);
  });
});
