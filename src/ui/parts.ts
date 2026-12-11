// 画面に共通の部品

import { track } from '../analytics';
import { config } from '../data';
import { t } from '../i18n';
import { onSettingsChange, settings } from '../storage';
import { APP_VERSION } from '../version';
import { button, externalLink, h } from './dom';
import { drawSheepWithProp, loadSheep, sheepUrl } from './props';

const SPEAKER_ON =
  '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
const SPEAKER_OFF =
  '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 9.5l5 5m0-5l-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';

/** 右上の音のボタン（最初は鳴らさない）。戻り値の dispose で購読を解除 */
export function soundButton(): { el: HTMLButtonElement; dispose: () => void } {
  const el = h('button', { className: 'icon-btn', attrs: { type: 'button' } });
  const paint = () => {
    el.innerHTML = settings.sound ? SPEAKER_ON : SPEAKER_OFF;
    el.setAttribute('aria-label', t(settings.sound ? 'mute.on' : 'mute.off'));
    el.setAttribute('aria-pressed', String(settings.sound));
  };
  el.addEventListener('click', () => {
    settings.sound = !settings.sound;
  });
  paint();
  return { el, dispose: onSettingsChange(paint) };
}

/** 上の帯。withVersion はスタート画面だけ（C1） */
export function topBar(opts: { withVersion?: boolean; left?: HTMLElement | null } = {}): { el: HTMLElement; dispose: () => void } {
  const sound = soundButton();
  const el = h('div', { className: 'top-bar' }, [
    h('div', { className: 'top-left' }, [opts.left]),
    opts.withVersion ? h('span', { className: 'version', text: t('start.version', { version: APP_VERSION }) }) : null,
    sound.el,
  ]);
  return { el, dispose: sound.dispose };
}

export function sheepImg(typeId?: string, className = 'sheep'): HTMLImageElement {
  return h('img', { className, attrs: { src: sheepUrl(typeId), alt: '', width: '512', height: '512', decoding: 'async' } });
}

export type LinkFrom = 'start' | 'card';

/** まとめサイト（Ted App Lab）へのリンク（C2） */
export function portalLink(from: LinkFrom): HTMLAnchorElement {
  return externalLink(t('start.portal'), config.links.portal, () => track('main_app_click', { target: 'portal', from }));
}

export function tameruLink(from: LinkFrom): HTMLAnchorElement {
  return externalLink(t('actions.tameru'), config.links.tameru, () => track('main_app_click', { target: 'tameru', from }));
}

/** つくった人（X）へのリンク */
export function followLink(from: LinkFrom, text = t('actions.follow')): HTMLAnchorElement {
  return externalLink(text, config.links.follow, () => track('main_app_click', { target: 'follow', from }));
}

/** 「プライバシーについて」（設計書 M1・5.6）を開くリンク */
export function privacyLink(): HTMLButtonElement {
  return button(t('privacy.title'), openPrivacy, 'link');
}

function openPrivacy(): void {
  const dialog = h('dialog', { className: 'modal', attrs: { 'aria-labelledby': 'privacy-title' } });
  const close = () => dialog.close();
  dialog.append(
    h('div', { className: 'modal-panel' }, [
      h('h2', { className: 'modal-title', text: t('privacy.title'), attrs: { id: 'privacy-title' } }),
      h('div', { className: 'modal-body' }, [
        ...t('privacy.body').split('\n').map((p) => h('p', { text: p })),
        h('p', {}, [externalLink(t('privacy.vercelPolicy'), config.links.vercelPrivacy)]),
      ]),
      button(t('privacy.close'), close, 'btn btn-secondary'),
    ]),
  );
  dialog.addEventListener('close', () => dialog.remove());
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) close();
  });
  document.body.append(dialog);
  dialog.showModal();
}

/** ひつじと小物を描いた canvas（タイプ発表用） */
export function sheepCanvas(typeId: string, className = 'sheep'): HTMLCanvasElement {
  const size = 640;
  const canvas = h('canvas', { className, attrs: { width: String(size), height: String(size), 'aria-hidden': 'true' } });
  void loadSheep(typeId).then((img) => {
    const ctx = canvas.getContext('2d');
    if (ctx) drawSheepWithProp(ctx, img, typeId, 0, 0, size);
  });
  return canvas;
}
