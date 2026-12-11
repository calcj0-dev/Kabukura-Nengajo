// S3 ふりかえりカード（設計書 1.4・2章）：3枚。画面いっぱいのカード。タップで裏返って次へ
// 見た目（2026-12-11 オーナー決定）：数字をまん中に大きく、隅からひつじがのぞく、上に何枚目かの点

import { sfx } from '../../audio';
import { config } from '../../data';
import { cardKeys, cardPeeks } from '../../core/cards';
import { t } from '../../i18n';
import { session } from '../../session';
import type { ScreenFactory } from '../app';
import { h } from '../dom';
import { sheepCanvas, topBar } from '../parts';

const FLIP_MS = 180;

/** 文の中で空白に挟まれた数字（例：「推定 365回以上 見ました」の 365回以上）を大きくする */
export function emphasize(text: string): (Node | string)[] {
  return text.split(/ (\S*\d\S*) /).map((part, i) => (i % 2 === 1 ? h('strong', { className: 'big-num', text: part }) : part));
}

/** 1つ目の句点で2行に分ける（1行目が本文、2行目がひとこと） */
export function splitLines(text: string): [string, string] {
  const i = text.indexOf('\u3002');
  return i < 0 ? [text, ''] : [text.slice(0, i + 1), text.slice(i + 1)];
}

export const cardsScreen: ScreenFactory = (app) => {
  const keys = cardKeys(session.answers, config);
  const peeks = cardPeeks(session.answers, config);
  let index = 0;
  let turning = false;
  let timer = 0;
  const bar = topBar();
  const host = h('div', { className: 'cards-host' });
  const el = h('div', { className: 'screen cards' }, [bar.el, host]);

  function render(): void {
    const [main, punch] = splitLines(t(keys[index]!));
    const dots = keys.map((_, i) => h('span', { className: i === index ? 'dot on' : 'dot' }));
    const card = h('button', { className: `flip-card c${index + 1}`, attrs: { type: 'button', 'aria-label': `${index + 1}/${keys.length}` }, on: { click: next } }, [
      h('span', { className: 'card-dots', attrs: { 'aria-hidden': 'true' } }, dots),
      h('span', { className: 'card-body' }, [
        h('span', { className: 'card-main' }, emphasize(main)),
        punch ? h('span', { className: 'card-punch', text: punch }) : null,
      ]),
      h('span', { className: 'card-foot' }, [
        h('span', { className: 'card-note', text: t('cards.note') }),
        h('span', { className: 'card-next', text: t('cards.next') }),
      ]),
      sheepCanvas(peeks[index] === 'none' ? '' : peeks[index]!, 'card-sheep'),
    ]);
    host.replaceChildren(card);
    card.focus({ preventScroll: true });
  }

  function next(): void {
    if (turning) return;
    turning = true;
    sfx.flip();
    host.firstElementChild?.classList.add('flip-out');
    timer = window.setTimeout(() => {
      turning = false;
      index++;
      if (index < keys.length) render();
      else app.go('reveal');
    }, FLIP_MS);
  }

  render();
  return {
    el,
    unmount: () => {
      clearTimeout(timer);
      bar.dispose();
    },
  };
};
