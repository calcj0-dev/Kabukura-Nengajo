// 文言の取り出し（設計書 4章）。言語は起動時に1回だけ決める。公開時は常に ja（C7）
// キーは JSON の入れ子を . でつないだもの（例：start.heading）

import { messagesByLocale, type Locale } from '../data';
import { lookup, type MessageTree } from './lookup';

let messages: MessageTree = messagesByLocale.ja;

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
  const text = lookup(messages, key);
  return text === undefined ? key : format(text, vars);
}
