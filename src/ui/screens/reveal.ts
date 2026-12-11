// S4 タイプ発表（設計書 1.1・2章）：「2026年のあなたは」→ タイプ名 → ひつじ → ひとこと。［年賀状を作る］

import { track } from '../../analytics';
import { sfx } from '../../audio';
import { t } from '../../i18n';
import { session } from '../../session';
import type { ScreenFactory } from '../app';
import { button, h } from '../dom';
import { sheepCanvas, topBar } from '../parts';

export const revealScreen: ScreenFactory = (app) => {
  const type = session.type;
  track('reveal', { type });
  sfx.reveal();
  const bar = topBar();
  const el = h('div', { className: 'screen reveal' }, [
    bar.el,
    h('div', { className: 'reveal-main' }, [
      h('p', { className: 'reveal-lead', text: t('reveal.lead') }),
      h('h1', { className: 'reveal-name' }, [h('span', { text: t(`types.${type}`) }), h('small', { text: t('reveal.tail') })]),
      sheepCanvas(type, 'sheep reveal-sheep'),
      h('p', { className: 'reveal-line', text: t(`typeLines.${type}`) }),
      button(t('reveal.toCard'), () => app.go('card'), 'btn btn-primary'),
    ]),
  ]);
  return { el, unmount: bar.dispose };
};
