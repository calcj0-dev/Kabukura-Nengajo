// データの読み込みと検査（設計書 4章・C6）。中身は sim/validate.mjs の「1.」と同じ（T-01）
// 検査に通らないデータでは起動しない（ビルド時もテストで止める）

import rawConfig from './data/config.json';
import ja from './data/i18n/ja.json';
import { lookup, type MessageTree } from './i18n/lookup';
import type { Config } from './core/types';

export type Locale = 'ja';

const QUESTIONS = 7;
const OPTIONS = 4;
const TYPES = 8;
const CARDS = 3;
const RESOLUTIONS = 4;
const SIZES = { landscape: { w: 1200, h: 675 }, postcard: { w: 1181, h: 1748 } } as const;
const PORTAL = 'https://app-lab-rust.vercel.app';
const FORBIDDEN_NAMES = /Spotify|Wrapped/i;

/** 検査して、問題の一覧を返す（問題がなければ空） */
export function validateData(config: Config, messages: MessageTree): string[] {
  const errors: string[] = [];
  const check = (ok: unknown, msg: string) => {
    if (!ok) errors.push(msg);
  };
  const has = (key: string) => Boolean(lookup(messages, key));
  const questions = config.questions ?? [];
  const typeIds = (config.types ?? []).map((t) => t.id);

  check(questions.length === QUESTIONS && questions.every((q) => q.options?.length === OPTIONS), `questions: ${QUESTIONS} questions x ${OPTIONS} options`);
  for (const q of questions) {
    check(has(`questions.${q.id}.text`), `questions.${q.id}.text missing`);
    for (const o of q.options ?? []) {
      check(has(`questions.${q.id}.options.${o.id}`), `questions.${q.id}.options.${o.id} missing`);
      const pts = Object.keys(o.points ?? {});
      check(pts.length > 0, `${o.id}: no points`);
      for (const t of pts) check(typeIds.includes(t), `${o.id}: unknown type ${t}`);
    }
  }

  check(typeIds.length === TYPES && new Set(typeIds).size === TYPES, `types: ${TYPES} unique types`);
  for (const t of typeIds) check(has(`types.${t}`) && has(`typeLines.${t}`), `types.${t}: name or line missing`);
  for (const t of config.types ?? []) check(/^img\/[\w-]+\.(webp|png)$/.test(t.art ?? ''), `types.${t.id}.art must be img/<name>.webp|png`);
  check(/^img\/[\w-]+\.(webp|png)$/.test(config.art?.base ?? ''), 'art.base must be img/<name>.webp|png');

  check(config.cards?.length === CARDS, `cards: ${CARDS} cards`);
  for (const c of config.cards ?? []) {
    const q = questions.find((x) => x.id === c.fromQuestion);
    check(q, `cards.${c.id}: unknown question ${c.fromQuestion}`);
    for (const o of q?.options ?? []) {
      check(has(`cards.${c.id}.${o.id}`), `cards.${c.id}.${o.id} missing`);
      const peek = c.peek?.[o.id];
      check(peek === 'none' || typeIds.includes(peek ?? ''), `cards.${c.id}.peek.${o.id}: must be a type id or none`);
    }
  }

  check(config.resolutions?.length === RESOLUTIONS, `resolutions: ${RESOLUTIONS} items`);
  for (const r of config.resolutions ?? []) check(has(`resolutions.${r}`), `resolutions.${r} missing`);
  check(Number.isInteger(config.customResolution?.maxLength) && config.customResolution.maxLength > 0, 'customResolution.maxLength must be a positive integer');
  check(has('resolutions.custom') && has('resolutions.customLabel'), 'resolutions.custom / customLabel missing');

  for (const [k, s] of Object.entries(SIZES)) {
    const got = config.cardSizes?.[k as keyof typeof SIZES];
    check(got?.w === s.w && got?.h === s.h, `cardSizes.${k}: ${s.w}x${s.h}`);
  }
  check(config.nameInput === false, 'nameInput must be false');
  check(config.sounds?.enabledByDefault === false, 'sounds.enabledByDefault must be false');
  check(config.links?.portal?.startsWith(PORTAL), `links.portal must start with ${PORTAL}`);
  check(has('privacy.title') && has('privacy.body') && has('privacy.close') && has('privacy.vercelPolicy') && config.links?.vercelPrivacy, 'privacy: texts or link missing');
  check(!FORBIDDEN_NAMES.test(JSON.stringify(messages)), 'messages must not contain Spotify / Wrapped');

  return errors;
}

/** 検査して、問題があれば止める */
export function assertValid(config: Config, messages: MessageTree): void {
  const errors = validateData(config, messages);
  if (errors.length > 0) throw new Error(`Invalid data:\n- ${errors.join('\n- ')}`);
}

// JSON の推論型は選択肢ごとに形が違うため、検査を前提に Config として扱う
export const config = rawConfig as unknown as Config;
export const messagesByLocale: Record<Locale, MessageTree> = { ja };

assertValid(config, messagesByLocale.ja);
