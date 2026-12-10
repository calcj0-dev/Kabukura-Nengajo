// 端末への保存（設計書 1.7・5.3）。保存するのは音の設定だけ。キーは config.storageKey
// 保存できない環境（プライベートブラウズなど）では初期値で動く

import { config } from './data';

type Saved = { sound?: boolean };

function read(): Saved {
  try {
    return JSON.parse(globalThis.localStorage?.getItem(config.storageKey) ?? '{}') as Saved;
  } catch {
    return {};
  }
}

function write(v: Saved): void {
  try {
    globalThis.localStorage?.setItem(config.storageKey, JSON.stringify(v));
  } catch {
    // 保存できなくても使えるようにする
  }
}

type Listener = () => void;
const listeners = new Set<Listener>();

export const settings = {
  /** 音を鳴らすか。最初は鳴らさない（sounds.enabledByDefault） */
  get sound(): boolean {
    return read().sound ?? config.sounds.enabledByDefault;
  },
  set sound(v: boolean) {
    write({ ...read(), sound: v });
    for (const fn of listeners) fn();
  },
};

/** 設定が変わったら呼ばれる。戻り値で解除 */
export function onSettingsChange(fn: Listener): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
