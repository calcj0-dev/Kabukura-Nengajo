// S3 ふりかえりカード（設計書 1.4・2章）：3枚。画面いっぱいのカード。タップで次へ

import { config } from '../../data';
import { cardKeys } from '../../core/cards';
import { t } from '../../i18n';
import { session } from '../../session';
import type { ScreenFactory } from '../app';
import { h } from '../dom';
import { topBar } from '../parts';

/** 文の中で空白に挟まれた数字（例：「推定 365回以上 見ました」の 365回以上）を大きくする */
export function emphasize(text: string): (Node | string)[] {
  return text.split(/ (\S*\d\S*) /).map((part, i) => (i % 2 === 1 ? h('strong', { className: 'big-num', text: part }) : part));
}

/** 1つ目の句点で2行に分ける（1行目が本文、2行目がひとこと） */
export function splitLines(text: string): [string, string] {
  const i = text.indexOf('。');
  return i < 0 ? [text, ''] : [text.slice(0, i + 1), text.slice(i + 1)];
}

export const cardsScreen: ScreenFactory = (app) => {
  const keys = cardKeys(session.answers, config);
  let index = 0;
  const bar = topBar();
  const host = h('div', { className: 'cards-host' });
  const el = h('div', { className: 'screen cards' }, [bar.el, host]);

  function render(): void {
    const [main, punch] = splitLines(t(keys[index]!));
    const card = h('button', { className: `flip-card c${index + 1}`, attrs: { type: 'button' }, on: { click: next } }, [
      h('span', { className: 'card-count', text: `${index + 1} / ${keys.length}` }),
      h('span', { className: 'card-main' }, emphasize(main)),
      punch ? h('span', { className: 'card-punch', text: punch }) : null,
      h('span', { className: 'card-note', text: t('cards.note') }),
      h('span', { className: 'card-next', text: t('cards.next') }),
    ]);
    host.replaceChildren(card);
    card.focus({ preventScroll: true });
  }

  function next(): void {
    index++;
    if (index < keys.length) render();
    else app.go('reveal');
  }

  render();
  return { el, unmount: bar.dispose };
};
