// 効果音（設計書 1.7）。素材ファイルは使わず Web Audio で合成する。最初は鳴らさない（右上で鳴らせる）
// iOS は利用者が触ったときに AudioContext を作る・再開する必要がある

import { settings } from './storage';

let ctx: AudioContext | null = null;

/** 最初のタッチ・クリックで呼ぶ。以後は鳴らせるようになる */
export function unlockAudio(): void {
  try {
    if (!ctx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      ctx = new Ctor();
    }
    if (ctx.state === 'suspended') void ctx.resume();
  } catch {
    ctx = null;
  }
}

type Tone = { freq: number; to?: number; type?: OscillatorType; at?: number; dur: number; gain?: number };

function ready(): AudioContext | null {
  return settings.sound && ctx && ctx.state === 'running' ? ctx : null;
}

function play(tones: Tone[]): void {
  const ac = ready();
  if (!ac) return;
  const now = ac.currentTime;
  for (const tone of tones) {
    const t0 = now + (tone.at ?? 0);
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = tone.type ?? 'sine';
    osc.frequency.setValueAtTime(tone.freq, t0);
    if (tone.to) osc.frequency.exponentialRampToValueAtTime(tone.to, t0 + tone.dur);
    const peak = tone.gain ?? 0.15;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(peak, t0 + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + tone.dur);
    osc.connect(g).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + tone.dur + 0.02);
  }
}

/** シュッ：短いノイズを高い音だけ通して、すぐ消す */
function swish(): void {
  const ac = ready();
  if (!ac) return;
  const len = Math.floor(ac.sampleRate * 0.18);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1200, ac.currentTime);
  filter.frequency.exponentialRampToValueAtTime(4000, ac.currentTime + 0.16);
  const g = ac.createGain();
  g.gain.value = 0.25;
  src.connect(filter).connect(g).connect(ac.destination);
  src.start();
}

/** 琴の音に近い、はじく音（三角波を速く減衰させ、少し高い音を重ねる） */
function pluck(freq: number, at: number): Tone[] {
  return [
    { freq, type: 'triangle', at, dur: 0.9, gain: 0.16 },
    { freq: freq * 2, type: 'sine', at, dur: 0.35, gain: 0.05 },
  ];
}

export const sfx = {
  /** 選択肢：ポン */
  select: () => play([{ freq: 660, to: 990, dur: 0.1, gain: 0.14 }]),
  /** カードをめくる：シュッ */
  flip: () => swish(),
  /** タイプ発表：ポロロン（琴。都節の音階で下から上へ） */
  reveal: () => play([293.66, 311.13, 392, 440, 466.16, 587.33].flatMap((f, i) => pluck(f, i * 0.09))),
  /** 年賀状ができた：チャン */
  done: () =>
    play([
      { freq: 783.99, type: 'triangle', dur: 0.6, gain: 0.12 },
      { freq: 987.77, type: 'triangle', dur: 0.6, gain: 0.1 },
      { freq: 1174.66, type: 'triangle', dur: 0.6, gain: 0.1 },
    ]),
};
