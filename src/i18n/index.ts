// 文言の取り出し（設計書 4章）。言語は起動時に1回だけ決める。公開時は常に ja（C7）
// キーは JSON の入れ子を . でつないだもの（例：start.heading）

import ja from '../data/i18n/ja.json';

export type Locale = 'ja';

type Tree = { [key: string]: string | Tree };

const messagesByLocale: Record<Locale, Tree> = { ja };

let messages: Tree = messagesByLocale.ja;

export function setLocale(next: Locale): void {
  messages = messagesByLocale[next];
  if (typeof document !== 'undefined') document.documentElement.lang = next;
}

export type Vars = Record<string, string | number>;

/** {name} の形の差し込みを置き換える。値がない差し込みはそのまま残す */
export function format(template: string, vars: Vars = {}): string {
  return template.replace(/\{(\w+)\}/g, (all, name: string) => (name in vars ? String(vars[name]) : all));
}

/** キーの文言を引く。見つからなければキーをそのまま返す */
export function t(key: string, vars?: Vars): string {
  let node: string | Tree | undefined = messages;
  for (const part of key.split('.')) node = typeof node === 'object' ? node[part] : undefined;
  return typeof node === 'string' ? format(node, vars) : key;
}
