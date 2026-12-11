// ひつじの絵（2026-12-12 オーナー決定：タイプごとに別の絵）。読み込みと描画
// 絵は config.json の types[].art（tools/art/process.py で切り抜いた正方形。余白と足元の位置はそろっている）

import { config } from '../data';

const images = new Map<string, Promise<HTMLImageElement>>();

export function loadImage(url: string): Promise<HTMLImageElement> {
  let p = images.get(url);
  if (!p) {
    p = new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(`image load failed: ${url}`));
      img.src = url;
    });
    images.set(url, p);
  }
  return p;
}

/** タイプのひつじの絵の URL。タイプがない（スタート画面など）ときは基本の絵 */
export function sheepUrl(typeId?: string): string {
  const art = config.types.find((x) => x.id === typeId)?.art ?? config.art.base;
  return `./${art}`;
}

export const loadSheep = (typeId?: string) => loadImage(sheepUrl(typeId));

/** 正方形の枠（x, y, box）にひつじを描く */
export function drawSheep(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, box: number): void {
  ctx.drawImage(img, x, y, box, box);
}
