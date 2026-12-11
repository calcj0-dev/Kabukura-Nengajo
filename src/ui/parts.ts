// 画面に共通の部品

import { config } from '../data';
import { t } from '../i18n';
import { onSettingsChange, settings } from '../storage';
import { APP_VERSION } from '../version';
import { externalLink, h } from './dom';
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

/** まとめサイト（Ted App Lab）へのリンク（C2） */
export function portalLink(): HTMLAnchorElement {
  return externalLink(t('start.portal'), config.links.portal);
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
