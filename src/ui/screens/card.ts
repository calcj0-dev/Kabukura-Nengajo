// S5 年賀状（設計書 2章・6章）。#3 では仮の画面：タイプ名と［もう一度］だけ。中身は #4〜#5 で作る

import { t } from '../../i18n';
import { session } from '../../session';
import type { ScreenFactory } from '../app';
import { button, h } from '../dom';
import { portalLink, sheepImg, topBar } from '../parts';

export const cardScreen: ScreenFactory = (app) => {
  const type = session.type;
  const bar = topBar();
  const el = h('div', { className: 'screen card' }, [
    bar.el,
    h('div', { className: 'reveal-main' }, [
      h('p', { className: 'reveal-name' }, [h('span', { text: t(`types.${type}`) })]),
      sheepImg(type, 'sheep reveal-sheep'),
      button(t('actions.retry'), () => {
        session.reset();
        app.go('start');
      }, 'btn btn-primary'),
      h('p', {}, [portalLink()]),
      h('p', { className: 'disclaimer', text: t('card.note') }),
    ]),
  ]);
  return { el, unmount: bar.dispose };
};
