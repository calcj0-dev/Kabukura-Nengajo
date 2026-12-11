// T-05 文言の直書きがない（設計書 7.1）：src/ の .ts に日本語の文字列がない（コメントは除く）
// 文言データ（src/data/i18n/*.json）は対象外
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const SRC = fileURLToPath(new URL('../src/', import.meta.url));
const JAPANESE = /[　-ヿ㐀-鿿＀-￯]/;

function tsFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name);
    if (e.isDirectory()) return tsFiles(p);
    return p.endsWith('.ts') ? [p] : [];
  });
}

/** コメントを取り除く（文字列の中の // は URL などで使わない前提。URL は JSON に置く） */
function stripComments(src: string): string {
  return src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
}

describe('T-05 文言の直書きがない', () => {
  it('src/ の .ts に日本語の文字列がない', () => {
    const files = tsFiles(SRC);
    expect(files.length).toBeGreaterThan(10);
    const found: string[] = [];
    for (const f of files) {
      stripComments(readFileSync(f, 'utf-8'))
        .split('\n')
        .forEach((line, i) => {
          if (JAPANESE.test(line)) found.push(`${f}:${i + 1}: ${line.trim()}`);
        });
    }
    expect(found).toEqual([]);
  });

  it('日本語の直書きを見つけられる（確かめ）', () => {
    expect(JAPANESE.test(stripComments("const a = 'こんにちは'; // コメント"))).toBe(true);
    expect(JAPANESE.test(stripComments("const a = 1; // コメント"))).toBe(false);
  });
});
