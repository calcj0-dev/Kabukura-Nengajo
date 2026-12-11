// S1 スタート（設計書 2章）。見た目【案】：画面全体を1枚の年賀はがきに見せる（2026-12-12 オーナー依頼）

import { track } from '../../analytics';
import { config } from '../../data';
import { t } from '../../i18n';
import { session } from '../../session';
import type { ScreenFactory } from '../app';
import { button, h } from '../dom';
import { mizuhikiSvg, plumBranchSvg } from '../decor';
import { followLink, portalLink, privacyLink, sheepImg, topBar } from '../parts';

export const startScreen: ScreenFactory = (app) => {
  const bar = topBar({ withVersion: true });
  const plum = h('div', { className: 'postcard-plum' });
  plum.innerHTML = plumBranchSvg();
  const mizuhiki = h('div', { className: 'postcard-mizuhiki' });
  mizuhiki.innerHTML = mizuhikiSvg();

  const el = h('div', { className: 'screen start' }, [
    bar.el,
    h('div', { className: 'postcard' }, [
      plum,
      h('div', { className: 'postcard-mark' }, [
        h('span', { className: 'stamp', text: config.year.zodiac }),
        h('span', { className: 'postcard-year', text: String(config.year.newYear) }),
      ]),
      h('h1', { className: 'start-heading', text: t('start.heading') }),
      mizuhiki,
      sheepImg(undefined, 'sheep start-sheep'),
      h('p', { className: 'start-sub', text: t('start.sub') }),
      button(t('start.button'), () => {
        session.reset();
        track('start', {});
        app.go('quiz');
      }, 'btn btn-primary'),
    ]),
    h('footer', { className: 'foot' }, [
      h('p', { className: 'disclaimer', text: t('start.disclaimer') }),
      h('p', {}, [portalLink('start')]),
      h('p', { className: 'credit' }, [followLink('start', t('start.credit')), privacyLink()]),
    ]),
  ]);
  return { el, unmount: bar.dispose };
};
