// S5 年賀状（設計書 1.6・2章・6章）：プレビュー、［横長（X用）／はがき］、抱負を4つから選ぶか自分で書く
// ［画像を保存］［X にポスト］は #5 で足す

import { config } from '../../data';
import { chars, normalizeResolution } from '../../core/resolution';
import { t } from '../../i18n';
import { session, type Format } from '../../session';
import { renderNengajo } from '../../share/nengajo';
import type { ScreenFactory } from '../app';
import { button, externalLink, h } from '../dom';
import { portalLink, topBar } from '../parts';

const FORMATS: Format[] = ['landscape', 'postcard'];
const TYPING_DELAY_MS = 150;

export const cardScreen: ScreenFactory = (app) => {
  const type = session.type;
  const max = config.customResolution.maxLength;
  const bar = topBar();
  const canvas = h('canvas', { className: 'nengajo', attrs: { role: 'img', 'aria-label': t(`types.${type}`) } });
  const preview = h('div', { className: 'preview' }, [canvas]);

  let drawing = 0;
  const redraw = () => {
    const id = ++drawing;
    preview.dataset.format = session.format;
    // 描いている途中に切り替えたら、最後の分だけを使う
    const off = document.createElement('canvas');
    const input = { format: session.format, type, resolution: session.resolution, customText: session.customText };
    void renderNengajo(off, input).then(() => {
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
      session.customText = '';
      field.value = '';
      paint();
      redraw();
    }, 'chip'),
  );

  // 自分で書く：1字以上書くと、その言葉が抱負になる。空に戻すと選んだ抱負に戻る
  const field = h('input', {
    className: 'custom-input',
    attrs: { type: 'text', enterkeyhint: 'done', autocomplete: 'off', placeholder: t('resolutions.custom', { max }), 'aria-label': t('resolutions.customLabel') },
  });
  const counter = h('span', { className: 'custom-count' });
  let composing = false;
  let timer = 0;
  const onType = () => {
    // 変換中は字を削らない（確定してから max 字に切る）
    if (!composing) {
      const fixed = normalizeResolution(field.value, max);
      if (normalizeResolution(field.value, Infinity) !== fixed) field.value = fixed;
    }
    session.customText = normalizeResolution(field.value, max);
    paint();
    clearTimeout(timer);
    timer = window.setTimeout(redraw, TYPING_DELAY_MS);
  };
  field.addEventListener('compositionstart', () => (composing = true));
  field.addEventListener('compositionend', () => {
    composing = false;
    onType();
  });
  field.addEventListener('input', onType);
  field.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !composing) field.blur();
  });

  const paint = () => {
    formatBtns.forEach((b, i) => b.setAttribute('aria-pressed', String(FORMATS[i] === session.format)));
    const custom = session.customText !== '';
    resolutionBtns.forEach((b, i) => b.setAttribute('aria-pressed', String(!custom && config.resolutions[i] === session.resolution)));
    field.classList.toggle('active', custom);
    counter.textContent = `${chars(session.customText).length}/${max}`;
  };

  const el = h('div', { className: 'screen card' }, [
    bar.el,
    h('div', { className: 'segs' }, formatBtns),
    preview,
    h('p', { className: 'section-label', text: t('resolutions.heading') }),
    h('div', { className: 'chips' }, resolutionBtns),
    h('label', { className: 'custom' }, [field, counter]),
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

  field.value = session.customText;
  paint();
  redraw();
  return {
    el,
    unmount: () => {
      clearTimeout(timer);
      bar.dispose();
    },
  };
};
