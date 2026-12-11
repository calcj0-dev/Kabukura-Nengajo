// タイプごとの小物（設計書 1.5）。絵文字は使わず、Canvas の単純な図形で描く【案・U2】
// 座標はひつじの絵（512×512）の中の位置。絵の見える範囲はおよそ x 59〜427・y 37〜478

import { config } from '../data';
import { t } from '../i18n';

export const ART_SIZE = 512;

/** ひつじを描く枠の中での、絵の大きさと位置（上と左右に小物の余白をとる） */
const SHEEP_SCALE = 0.78;
const TOP_PAD = 0.16;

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

/** タイプのひつじの絵の URL。迷える子羊だけ「？」付きの元の絵（設計書 1.5） */
export function sheepUrl(typeId?: string): string {
  const type = config.types.find((x) => x.id === typeId);
  const key = type?.id === 'lost' && config.art.lostUsesOriginal ? 'sheep_lost' : (type?.art ?? 'sheep_base');
  return `./img/${key}.png`;
}

export const loadSheep = (typeId?: string) => loadImage(sheepUrl(typeId));

/**
 * 正方形の枠（x, y, box）に、ひつじと小物を描く
 * fontFamily は「途中下車」の札などの文字に使う
 */
export function drawSheepWithProp(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  typeId: string,
  x: number,
  y: number,
  box: number,
  fontFamily = 'sans-serif',
): void {
  const size = box * SHEEP_SCALE;
  const left = x + (box - size) / 2;
  const top = y + box * TOP_PAD;
  const u = size / ART_SIZE;
  ctx.save();
  ctx.translate(left, top);
  ctx.scale(u, u);
  const prop = config.types.find((tp) => tp.id === typeId)?.prop;
  if (prop === 'herd') drawHerdBehind(ctx, img);
  ctx.drawImage(img, 0, 0, ART_SIZE, ART_SIZE);
  const draw = prop ? PROPS[prop] : undefined;
  draw?.(ctx, fontFamily);
  ctx.restore();
}

type PropDrawer = (ctx: CanvasRenderingContext2D, fontFamily: string) => void;

const INK = '#5a3a28';

function line(ctx: CanvasRenderingContext2D, pts: [number, number][], width: number, color: string): void {
  ctx.beginPath();
  pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/** 群れ：後ろに同じ絵を薄く小さく2匹 */
function drawHerdBehind(ctx: CanvasRenderingContext2D, img: HTMLImageElement): void {
  ctx.save();
  ctx.globalAlpha = 0.38;
  ctx.drawImage(img, -95, 150, 300, 300);
  ctx.drawImage(img, 300, 165, 280, 280);
  ctx.restore();
}

const PROPS: Record<string, PropDrawer> = {
  /** 眠れない：頭の上に小さな折れ線グラフ、目の下にくま */
  sleepless(ctx) {
    roundRect(ctx, 150, -92, 160, 100, 14);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = INK;
    ctx.stroke();
    line(ctx, [[168, -12], [198, -34], [222, -20], [250, -62], [272, -44], [294, -72]], 7, '#d93a3f');
    ctx.fillStyle = 'rgba(128, 96, 170, 0.6)';
    for (const [ex, ey] of [[198, 236], [293, 188]] as const) {
      ctx.beginPath();
      ctx.ellipse(ex, ey, 24, 9, 0, 0, Math.PI);
      ctx.fill();
    }
  },

  /** ガチホ：Zzz とナイトキャップ */
  gachiho(ctx, font) {
    // ナイトキャップ（頭の上から左へ垂れる）
    ctx.beginPath();
    ctx.moveTo(125, 112);
    ctx.quadraticCurveTo(220, 10, 345, 78);
    ctx.quadraticCurveTo(250, -40, 60, -12);
    ctx.quadraticCurveTo(110, 30, 125, 112);
    ctx.closePath();
    ctx.fillStyle = '#3d5a99';
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = INK;
    ctx.stroke();
    // 縁の白い帯
    line(ctx, [[120, 108], [220, 58], [350, 82]], 18, '#ffffff');
    line(ctx, [[120, 108], [220, 58], [350, 82]], 3, '#c9ccd6');
    // 先の玉
    ctx.beginPath();
    ctx.arc(56, -10, 20, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = INK;
    ctx.stroke();
    // Zzz
    ctx.fillStyle = '#3d5a99';
    ctx.textBaseline = 'alphabetic';
    for (const [zx, zy, zs] of [[392, 70, 40], [432, 30, 52], [478, -18, 64]] as const) {
      ctx.font = `700 ${zs}px ${font}`;
      ctx.fillText('Z', zx, zy);
    }
  },

  /** 群れ：後ろの2匹は drawHerdBehind で描く */
  herd() {},

  /** 狼狽：汗のしずくと、走る線 */
  panic(ctx) {
    ctx.fillStyle = '#5aa9e6';
    ctx.strokeStyle = '#2f6fae';
    ctx.lineWidth = 3;
    for (const [dx, dy, s] of [[395, 120, 1.1], [438, 165, 0.8], [120, 128, 0.9]] as const) {
      ctx.beginPath();
      ctx.moveTo(dx, dy - 26 * s);
      ctx.quadraticCurveTo(dx + 16 * s, dy, dx, dy + 12 * s);
      ctx.quadraticCurveTo(dx - 16 * s, dy, dx, dy - 26 * s);
      ctx.fill();
      ctx.stroke();
    }
    for (const [lx, ly, len] of [[10, 330, 110], [30, 372, 120], [0, 414, 130]] as const) {
      line(ctx, [[lx, ly], [lx + len, ly]], 7, 'rgba(90, 58, 40, 0.55)');
    }
  },

  /** 羊の皮をかぶった狼：頭に灰色の三角の耳（カチューシャ） */
  wolf(ctx) {
    line(ctx, [[110, 120], [180, 62], [260, 42], [345, 66]], 10, '#4b4f58');
    for (const [bx, tip] of [
      [[150, 80], [175, -10]],
      [[270, 46], [305, -40]],
    ] as const) {
      const [x0, y0] = bx;
      ctx.beginPath();
      ctx.moveTo(x0 - 6, y0 + 10);
      ctx.lineTo(tip[0], tip[1]);
      ctx.lineTo(x0 + 70, y0 - 4);
      ctx.closePath();
      ctx.fillStyle = '#8a8f99';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#3c3f46';
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x0 + 14, y0 + 2);
      ctx.lineTo(tip[0] + 2, tip[1] + 34);
      ctx.lineTo(x0 + 52, y0 - 4);
      ctx.closePath();
      ctx.fillStyle = '#f2b6b6';
      ctx.fill();
    }
  },

  /** 毛を刈られた：横に刈られた毛のかたまり（雲の形）とハサミ */
  sheared(ctx) {
    ctx.fillStyle = '#fff6e6';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    const puffs: [number, number, number][] = [[430, 440, 30], [470, 430, 32], [505, 446, 26], [450, 410, 26], [490, 404, 24]];
    for (const [px, py, r] of puffs) {
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (const [px, py, r] of puffs) {
      ctx.beginPath();
      ctx.arc(px, py, r - 2, 0, Math.PI * 2);
      ctx.fill();
    }
    // ハサミ
    ctx.save();
    ctx.translate(470, 300);
    ctx.rotate(-0.5);
    line(ctx, [[-6, 0], [-6, -70]], 9, '#9aa3ad');
    line(ctx, [[6, 0], [14, -68]], 9, '#b7bec7');
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#d93a3f';
    for (const hx of [-16, 18]) {
      ctx.beginPath();
      ctx.ellipse(hx, 18, 13, 17, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  },

  /** 早く降りた：足元に「途中下車」の札 */
  early(ctx, font) {
    line(ctx, [[85, 400], [85, 480]], 10, '#8a5a35');
    roundRect(ctx, -20, 330, 210, 76, 10);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#2f6f4f';
    ctx.stroke();
    ctx.fillStyle = '#2f6f4f';
    ctx.font = `700 40px ${font}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(t('props.early'), 85, 369, 190);
    ctx.textAlign = 'start';
  },

  /** 迷える子羊：なし（元の絵の「？」） */
  lost() {},
};
