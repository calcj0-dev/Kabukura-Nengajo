// S5 年賀状（設計書 1.6・2章・6章）：プレビュー、［横長（X用）／はがき］、抱負を4つから選ぶ
// ［画像を保存］［X にポスト］は #5 で足す

import { config } from '../../data';
import { t } from '../../i18n';
import { session, type Format } from '../../session';
import { renderNengajo } from '../../share/nengajo';
import type { ScreenFactory } from '../app';
import { button, externalLink, h } from '../dom';
import { portalLink, topBar } from '../parts';

const FORMATS: Format[] = ['landscape', 'postcard'];

export const cardScreen: ScreenFactory = (app) => {
  const type = session.type;
  const bar = topBar();
  const canvas = h('canvas', { className: 'nengajo', attrs: { role: 'img', 'aria-label': t(`types.${type}`) } });
  const preview = h('div', { className: 'preview' }, [canvas]);

  let drawing = 0;
  const redraw = () => {
    const id = ++drawing;
    preview.dataset.format = session.format;
    // 描いている途中に切り替えたら、最後の分だけを使う
    const off = document.createElement('canvas');
    void renderNengajo(off, { format: session.format, type, resolution: session.resolution }).then(() => {
      if (id !== drawing) return;
      canvas.width = off.width;
      canvas.height = off.height;
      canvas.getContext('2d')?.drawImage(off, 0, 0);
    });
  };

  const formatBtns = FORMATS.map((f) =>
    button(t(`card.${f}`), () => {
      session.format = f;
      paint();
      redraw();
    }, 'seg'),
  );
  const resolutionBtns = config.resolutions.map((r) =>
    button(t(`resolutions.${r}`), () => {
      session.resolution = r;
      paint();
      redraw();
    }, 'chip'),
  );
  const paint = () => {
    formatBtns.forEach((b, i) => b.setAttribute('aria-pressed', String(FORMATS[i] === session.format)));
    resolutionBtns.forEach((b, i) => b.setAttribute('aria-pressed', String(config.resolutions[i] === session.resolution)));
  };

  const el = h('div', { className: 'screen card' }, [
    bar.el,
    h('div', { className: 'segs' }, formatBtns),
    preview,
    h('p', { className: 'section-label', text: t('resolutions.heading') }),
    h('div', { className: 'chips' }, resolutionBtns),
    h('div', { className: 'actions' }, [
      button(t('actions.retry'), () => {
        session.reset();
        app.go('start');
      }, 'btn btn-secondary'),
    ]),
    h('footer', { className: 'foot' }, [
      h('p', {}, [externalLink(t('actions.tameru'), config.links.tameru)]),
      h('p', {}, [portalLink()]),
      h('p', { className: 'disclaimer', text: t('card.note') }),
    ]),
  ]);

  paint();
  redraw();
  return { el, unmount: bar.dispose };
};
