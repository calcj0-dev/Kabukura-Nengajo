// S1 スタート（設計書 2章）

import { config } from '../../data';
import { t } from '../../i18n';
import { session } from '../../session';
import type { ScreenFactory } from '../app';
import { button, externalLink, h } from '../dom';
import { portalLink, sheepImg, topBar } from '../parts';

export const startScreen: ScreenFactory = (app) => {
  const bar = topBar({ withVersion: true });
  const el = h('div', { className: 'screen start' }, [
    bar.el,
    h('div', { className: 'start-main' }, [
      h('h1', { className: 'start-heading', text: t('start.heading') }),
      sheepImg(undefined, 'sheep start-sheep'),
      h('p', { className: 'start-sub', text: t('start.sub') }),
      button(t('start.button'), () => {
        session.reset();
        app.go('quiz');
      }, 'btn btn-primary'),
    ]),
    h('footer', { className: 'foot' }, [
      h('p', { className: 'disclaimer', text: t('start.disclaimer') }),
      h('p', {}, [portalLink()]),
      h('p', { className: 'credit' }, [externalLink(t('start.credit'), config.links.follow)]),
    ]),
  ]);
  return { el, unmount: bar.dispose };
};
