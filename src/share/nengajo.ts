// 年賀状の画像（設計書 6章）。横長 1200×675（X 用）と、はがき 1181×1748（保存・印刷用）
// 見た目【案・U2】：白地に赤と金。梅と水引を単純な図形で。実在の年賀状サービスのデザインに寄せない

import { config } from '../data';
import { t } from '../i18n';
import type { Format } from '../session';
import { drawSheepWithProp, loadSheep } from '../ui/props';

/** customText が空でなければ、resolution より優先する（抱負の自由入力） */
export type NengajoInput = { format: Format; type: string; resolution: string; customText?: string };

const COLOR = {
  paper: '#fffdf8',
  red: '#c4302b',
  gold: '#b8892b',
  goldSoft: '#f6ecd3',
  ink: '#2a1f1b',
  sub: '#7a6d66',
  plum: '#e05a74',
  plumCenter: '#f6d26b',
  branch: '#6b4a32',
};

const SERIF = '"Hiragino Mincho ProN", "Yu Mincho", "YuMincho", "Noto Serif JP", serif';
const SANS = '"Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic", "Noto Sans JP", sans-serif';

/** 年賀状に出す作品の URL（https:// と最後の / を外す） */
export function displayUrl(url: string = import.meta.env.VITE_SITE_URL ?? ''): string {
  return url.replace(/^https?:\/\//, '').replace(/\/$/, '');
}

/** 年賀状に載せる文（T-04 で確かめる） */
export function nengajoTexts(input: Pick<NengajoInput, 'type' | 'resolution' | 'customText'>) {
  return {
    /** あいさつ。文言の改行の位置で、はがきは2行にする（横長は1行） */
    greeting: t('card.greeting').split('\n'),
    year: t('card.year'),
    lead: t('reveal.lead'),
    name: t('card.typeName', { type: t(`types.${input.type}`) }),
    tail: t('reveal.tail'),
    line: t(`typeLines.${input.type}`),
    resolution: t('card.resolution', { text: input.customText || t(`resolutions.${input.resolution}`) }),
    hashtag: t('card.hashtag'),
    note: t('card.note'),
    url: displayUrl(),
  };
}

/** 年賀状を canvas に描く。絵と字体を読み込んでから描く */
export async function renderNengajo(canvas: HTMLCanvasElement, input: NengajoInput): Promise<void> {
  const { w, h } = config.cardSizes[input.format];
  const [img] = await Promise.all([loadSheep(input.type), document.fonts?.ready]);
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const tx = nengajoTexts(input);
  ctx.fillStyle = COLOR.paper;
  ctx.fillRect(0, 0, w, h);
  if (input.format === 'landscape') drawLandscape(ctx, img, input, tx, w, h);
  else drawPostcard(ctx, img, input, tx, w, h);
}

type Texts = ReturnType<typeof nengajoTexts>;

function drawLandscape(ctx: CanvasRenderingContext2D, img: HTMLImageElement, input: NengajoInput, tx: Texts, w: number, h: number): void {
  frame(ctx, w, h, 18);
  plumBranch(ctx, w - 40, 40, 0.85, 1);
  mizuhiki(ctx, 500, 168, 260);

  // 見出し
  const greeting = tx.greeting.join('');
  const gSize = fitSize(ctx, greeting, 760, 56, SERIF, 700);
  text(ctx, greeting, 70, 108, { size: gSize, font: SERIF, weight: 700, color: COLOR.red });
  text(ctx, tx.year, 70 + measure(ctx, greeting, gSize, SERIF, 700) + 22, 106, { size: 40, font: SERIF, weight: 700, color: COLOR.gold });

  // ひつじ
  drawSheepWithProp(ctx, img, input.type, 40, 130, 440, SANS);

  // 文
  const x = 500;
  const maxW = w - x - 70;
  text(ctx, tx.lead, x, 240, { size: 32, font: SANS, color: COLOR.sub });
  fitText(ctx, tx.name + tx.tail, x - 12, 318, maxW + 12, 56, SERIF, 700, COLOR.red);
  text(ctx, tx.line, x, 390, { size: 32, font: SANS, color: COLOR.ink, maxWidth: maxW });
  resolutionBox(ctx, tx.resolution, x, 430, maxW, 76, 32);

  // 下の帯
  const by = h - 52;
  text(ctx, tx.hashtag, 70, by, { size: 26, font: SANS, weight: 700, color: COLOR.red });
  text(ctx, tx.note, w / 2, by, { size: 22, font: SANS, color: COLOR.sub, align: 'center' });
  text(ctx, tx.url, w - 70, by, { size: 22, font: SANS, color: COLOR.sub, align: 'right' });
}

/** はがき（100×148mm を 300dpi）。端から 5mm（約60px）の内側に文字を収める */
function drawPostcard(ctx: CanvasRenderingContext2D, img: HTMLImageElement, input: NengajoInput, tx: Texts, w: number, h: number): void {
  const safe = 60;
  frame(ctx, w, h, safe);
  plumBranch(ctx, w - safe - 20, safe + 20, 0.9, 1);

  // 見出し（1字ずつ間をあける）
  const gMax = w - safe * 2 - 200;
  const gSize = Math.min(...tx.greeting.map((g) => fitSize(ctx, g, gMax, 100, SERIF, 700)));
  tx.greeting.forEach((g, i) => text(ctx, g, w / 2, 230 + i * (gSize + 22), { size: gSize, font: SERIF, weight: 700, color: COLOR.red, align: 'center' }));
  const yearY = 230 + tx.greeting.length * (gSize + 22) + 50;
  text(ctx, tx.year, w / 2, yearY, { size: 64, font: SERIF, weight: 700, color: COLOR.gold, align: 'center' });
  mizuhiki(ctx, w / 2 - 170, yearY + 32, 340);

  // ひつじ
  const box = 720;
  drawSheepWithProp(ctx, img, input.type, (w - box) / 2, yearY + 50, box, SANS);

  // 文
  const maxW = w - safe * 2 - 120;
  text(ctx, tx.lead, w / 2, 1270, { size: 44, font: SANS, color: COLOR.sub, align: 'center' });
  fitText(ctx, tx.name + tx.tail, w / 2, 1360, maxW, 76, SERIF, 700, COLOR.red, 'center');
  text(ctx, tx.line, w / 2, 1445, { size: 46, font: SANS, color: COLOR.ink, align: 'center', maxWidth: maxW });
  const bw = Math.min(maxW, measure(ctx, tx.resolution, 42, SANS, 700) + 80);
  resolutionBox(ctx, tx.resolution, (w - bw) / 2, 1490, bw, 96, 42);

  const by = h - safe - 40;
  text(ctx, tx.hashtag, safe + 50, by, { size: 34, font: SANS, weight: 700, color: COLOR.red });
  text(ctx, tx.note, w - safe - 50, by, { size: 28, font: SANS, color: COLOR.sub, align: 'right' });
}

// ---- 部品 ----

type TextOpts = {
  size: number;
  font: string;
  weight?: number;
  color: string;
  align?: CanvasTextAlign;
  maxWidth?: number;
};

function measure(ctx: CanvasRenderingContext2D, s: string, size: number, font: string, weight = 400): number {
  ctx.font = `${weight} ${size}px ${font}`;
  return ctx.measureText(s).width;
}

function text(ctx: CanvasRenderingContext2D, s: string, x: number, y: number, o: TextOpts): void {
  ctx.font = `${o.weight ?? 400} ${o.size}px ${o.font}`;
  ctx.fillStyle = o.color;
  ctx.textAlign = o.align ?? 'left';
  ctx.textBaseline = 'alphabetic';
  if (o.maxWidth) ctx.fillText(s, x, y, o.maxWidth);
  else ctx.fillText(s, x, y);
}

/** 幅に収まるまで文字を小さくする（字の形はつぶさない） */
function fitText(
  ctx: CanvasRenderingContext2D,
  s: string,
  x: number,
  y: number,
  maxW: number,
  size: number,
  font: string,
  weight: number,
  color: string,
  align: CanvasTextAlign = 'left',
): void {
  text(ctx, s, x, y, { size: fitSize(ctx, s, maxW, size, font, weight), font, weight, color, align });
}

/** 幅に収まる文字の大きさ */
function fitSize(ctx: CanvasRenderingContext2D, s: string, maxW: number, size: number, font: string, weight: number): number {
  let fs = size;
  while (fs > 20 && measure(ctx, s, fs, font, weight) > maxW) fs -= 2;
  return fs;
}

/** 金の二重の枠 */
function frame(ctx: CanvasRenderingContext2D, w: number, h: number, inset: number): void {
  ctx.strokeStyle = COLOR.gold;
  ctx.lineWidth = 4;
  ctx.strokeRect(inset, inset, w - inset * 2, h - inset * 2);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(inset + 10, inset + 10, w - (inset + 10) * 2, h - (inset + 10) * 2);
}

/** 抱負の枠 */
function resolutionBox(ctx: CanvasRenderingContext2D, s: string, x: number, y: number, w: number, h: number, size: number): void {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, h / 2);
  ctx.fillStyle = COLOR.goldSoft;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = COLOR.gold;
  ctx.stroke();
  const fs = fitSize(ctx, s, w - 48, size, SANS, 700);
  text(ctx, s, x + w / 2, y + h / 2 + fs * 0.36, { size: fs, font: SANS, weight: 700, color: COLOR.ink, align: 'center' });
}

/** 梅の花（5枚の丸い花びら） */
function plum(ctx: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  ctx.fillStyle = COLOR.plum;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(x, y, r * 0.28, 0, Math.PI * 2);
  ctx.fillStyle = COLOR.plumCenter;
  ctx.fill();
}

/** 梅の枝。(x, y) が角。dir=1 で左へ、-1 で右へ伸ばす。flip で上下を返す */
function plumBranch(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, dir: 1 | -1, flip = false): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * dir, scale * (flip ? -1 : 1));
  ctx.strokeStyle = COLOR.branch;
  ctx.lineCap = 'round';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-70, 30, -170, 40);
  ctx.moveTo(-80, 26);
  ctx.quadraticCurveTo(-110, 60, -120, 100);
  ctx.stroke();
  plum(ctx, -170, 40, 26);
  plum(ctx, -120, 100, 22);
  plum(ctx, -60, 10, 20);
  ctx.fillStyle = COLOR.plum;
  for (const [bx, by] of [[-200, 60], [-140, 125]] as const) {
    ctx.beginPath();
    ctx.arc(bx, by, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** 水引（赤・金・赤の3本の波） */
function mizuhiki(ctx: CanvasRenderingContext2D, x: number, y: number, width: number): void {
  const colors = [COLOR.red, COLOR.gold, COLOR.red];
  colors.forEach((c, i) => {
    ctx.beginPath();
    for (let k = 0; k <= 40; k++) {
      const px = x + (width * k) / 40;
      const py = y + i * 9 + Math.sin((k / 40) * Math.PI * 2) * 10;
      if (k) ctx.lineTo(px, py);
      else ctx.moveTo(px, py);
    }
    ctx.lineWidth = 4;
    ctx.strokeStyle = c;
    ctx.stroke();
  });
}
