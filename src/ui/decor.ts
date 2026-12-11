// 年賀状らしい飾り（梅の枝・水引）の SVG。年賀状の画像（share/nengajo.ts）と同じ色と形
// 【案】2026-12-12 オーナー依頼「タイトル画面をもっと年賀状っぽく」

const PLUM = '#e05a74';
const PLUM_CENTER = '#f6d26b';
const BRANCH = '#6b4a32';
const RED = '#c4302b';
const GOLD = '#b8892b';

function flower(x: number, y: number, r: number): string {
  const petals = Array.from({ length: 5 }, (_, i) => {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    return `<circle cx="${(x + Math.cos(a) * r * 0.62).toFixed(1)}" cy="${(y + Math.sin(a) * r * 0.62).toFixed(1)}" r="${(r * 0.5).toFixed(1)}" fill="${PLUM}"/>`;
  }).join('');
  return `${petals}<circle cx="${x}" cy="${y}" r="${(r * 0.28).toFixed(1)}" fill="${PLUM_CENTER}"/>`;
}

/** 右上の角から左下へ伸びる梅の枝（幅 200 × 高さ 140 の枠） */
export function plumBranchSvg(): string {
  return `<svg viewBox="0 0 200 140" aria-hidden="true"><path d="M200 0 Q130 30 30 40 M120 26 Q90 60 80 100" fill="none" stroke="${BRANCH}" stroke-width="7" stroke-linecap="round"/>${flower(30, 40, 26)}${flower(80, 100, 22)}${flower(140, 10, 20)}<circle cx="0" cy="60" r="7" fill="${PLUM}"/><circle cx="60" cy="125" r="7" fill="${PLUM}"/></svg>`;
}

/** 水引（赤・金・赤の3本の波） */
export function mizuhikiSvg(): string {
  const wave = (dy: number, c: string) => {
    const pts = Array.from({ length: 41 }, (_, k) => `${((340 * k) / 40).toFixed(1)},${(14 + dy + Math.sin((k / 40) * Math.PI * 2) * 10).toFixed(1)}`).join(' ');
    return `<polyline points="${pts}" fill="none" stroke="${c}" stroke-width="4"/>`;
  };
  return `<svg viewBox="0 0 340 46" aria-hidden="true">${wave(0, RED)}${wave(9, GOLD)}${wave(18, RED)}</svg>`;
}
