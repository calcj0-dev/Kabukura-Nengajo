// S5 年賀状（設計書 1.6・2章・6章）：プレビュー、［横長（X用）／はがき］、抱負を4つから選ぶか自分で書く
// ［画像を保存］（選んでいる形）［X にポスト］（横長を添える）［もう一度］［タイトルに戻る］（設計書 2章・5.5）

import { track } from '../../analytics';
import { sfx } from '../../audio';
import { config } from '../../data';
import { chars, normalizeResolution } from '../../core/resolution';
import { t } from '../../i18n';
import { session, type Format } from '../../session';
import { renderNengajo } from '../../share/nengajo';
import { canShareImage, canvasToBlob, saveImage, shareText, shareWithImage, xIntentUrl } from '../../share/share';
import type { ScreenFactory } from '../app';
import { button, h } from '../dom';
import { followLink, portalLink, privacyLink, tameruLink, topBar } from '../parts';

const FORMATS: Format[] = ['landscape', 'postcard'];
const TYPING_DELAY_MS = 150;

export const cardScreen: ScreenFactory = (app) => {
  const type = session.type;
  const max = config.customResolution.maxLength;
  const bar = topBar();
  // プレビューは画像（img）にする。保存のボタンが使えない端末でも、長押しで保存できるように
  const preview = h('img', { className: 'nengajo', attrs: { alt: t(`types.${type}`) } });
  const previewBox = h('div', { className: 'preview' }, [preview]);

  // 画像は2つの形とも、描くたびに作っておく（ボタンを押した瞬間に共有を始めるため。待つと端末に止められる）
  const blobs: Partial<Record<Format, Blob | null>> = {};
  let drawing = 0;
  let first = true;
  const redraw = () => {
    const id = ++drawing;
    previewBox.dataset.format = session.format;
    // 描いている途中に切り替えたら、最後の分だけを使う
    void Promise.all(
      FORMATS.map(async (format) => {
        const c = document.createElement('canvas');
        await renderNengajo(c, { format, type, resolution: session.resolution, customText: session.customText });
        return [format, c, await canvasToBlob(c)] as const;
      }),
    ).then((done) => {
      if (id !== drawing) return;
      for (const [format, c, blob] of done) {
        blobs[format] = blob;
        if (format === session.format) preview.src = c.toDataURL('image/png');
      }
      if (first) {
        first = false;
        sfx.done();
      }
    });
  };

  const save = () => {
    const blob = blobs[session.format];
    if (!blob) return;
    track('save', { format: session.format, type });
    void saveImage(blob, session.format);
  };

  const post = () => {
    const text = shareText(type);
    const blob = blobs.landscape ?? null;
    if (blob && canShareImage(blob, 'landscape')) {
      track('share_click', { method: 'webshare', type });
      void shareWithImage(text, blob, 'landscape');
    } else {
      track('share_click', { method: 'intent', type });
      window.open(xIntentUrl(text), '_blank', 'noopener');
    }
  };

  const formatBtns = FORMATS.map((f) =>
    button(t(`card.${f}`), () => {
      if (session.format === f) return;
      session.format = f;
      track('card_format', { format: f });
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
    previewBox,
    h('p', { className: 'section-label', text: t('resolutions.heading') }),
    h('div', { className: 'chips' }, resolutionBtns),
    h('label', { className: 'custom' }, [field, counter]),
    h('div', { className: 'actions' }, [
      button(t('actions.post'), post, 'btn btn-primary'),
      button(t('actions.save'), save, 'btn btn-secondary'),
      h('div', { className: 'again' }, [
        // もう一度：スタート画面を通らず、1問目から答え直す
        button(t('actions.retry'), () => {
          track('retry', {});
          session.reset();
          app.go('quiz');
        }, 'link'),
        button(t('actions.toStart'), () => {
          session.reset();
          app.go('start');
        }, 'link'),
      ]),
    ]),
    h('footer', { className: 'foot' }, [
      h('p', { className: 'disclaimer', text: t('card.note') }),
      h('p', { className: 'foot-links' }, [tameruLink('card'), portalLink('card'), followLink('card')]),
      h('p', {}, [privacyLink()]),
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
