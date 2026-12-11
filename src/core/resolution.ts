// 抱負の自由入力（オーナー決定 2026-12-11：4つから選ぶか、15字まで自由に書ける）
// 書いた言葉は端末の中だけで使い、外には送らない（計測にも送らない）

/** 見た目の1文字ずつに分ける（絵文字や濁点の組み合わせを1字と数える） */
export function chars(s: string): string[] {
  const Seg = (Intl as { Segmenter?: typeof Intl.Segmenter }).Segmenter;
  if (Seg) return [...new Seg('ja', { granularity: 'grapheme' }).segment(s)].map((x) => x.segment);
  return Array.from(s);
}

/** 改行や続く空白を1つの空白にまとめ、前後の空白を外し、max 字までにする */
export function normalizeResolution(s: string, max: number): string {
  const one = s.replace(/\s+/g, ' ').trim();
  return chars(one).slice(0, max).join('').trim();
}
