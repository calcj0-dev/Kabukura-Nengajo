// 保存とシェア（設計書 5.5）。画像付きで Web Share できれば横長の画像を付ける。だめなら X の投稿画面

import { config } from '../data';
import { t } from '../i18n';
import type { Format } from '../session';

const X_INTENT = 'https://x.com/intent/post';

/** 作品の URL（環境変数 VITE_SITE_URL） */
export function siteUrl(): string {
  return (import.meta.env.VITE_SITE_URL as string | undefined) ?? '';
}

/** 投稿文（URL は別に付ける）：「2026年の私は『{type}』でした。今年もよろしくお願いします #株クラ年賀状」 */
export function shareText(typeId: string): string {
  return t('share.text', { type: t(`types.${typeId}`), hashtag: config.hashtag });
}

export function fileName(format: Format): string {
  return `kabukura-nengajo-${format}.png`;
}

export function imageFile(blob: Blob, format: Format): File {
  return new File([blob], fileName(format), { type: 'image/png' });
}

export function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}

/** 画像付きで Web Share できる端末か */
export function canShareImage(blob: Blob | null, format: Format): boolean {
  if (!blob || typeof navigator.canShare !== 'function' || typeof navigator.share !== 'function') return false;
  try {
    return navigator.canShare({ files: [imageFile(blob, format)] });
  } catch {
    return false;
  }
}

/** X の投稿画面の URL（画像は付かない） */
export function xIntentUrl(text: string, url = siteUrl()): string {
  // 空白は + ではなく %20 にする（X の投稿画面で確実に空白として扱われるように）
  return `${X_INTENT}?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
}

/** Web Share（画像＋投稿文＋URL）。中止・失敗したときは false */
export async function shareWithImage(text: string, blob: Blob, format: Format): Promise<boolean> {
  try {
    await navigator.share({ files: [imageFile(blob, format)], text: `${text} ${siteUrl()}` });
    return true;
  } catch {
    return false;
  }
}

/**
 * 画像を保存する。スマホは共有シート（「画像を保存」「写真に追加」がある）を開く。
 * 共有シートが使えなければダウンロード。どれもだめならプレビューの画像を長押しで保存できる
 */
export async function saveImage(blob: Blob, format: Format): Promise<void> {
  if (matchMedia('(pointer: coarse)').matches && canShareImage(blob, format)) {
    try {
      await navigator.share({ files: [imageFile(blob, format)] });
      return;
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return;
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName(format);
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
