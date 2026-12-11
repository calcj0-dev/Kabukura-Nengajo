// 計測（設計書 5.4）：決まったイベントと属性だけを送る。失敗しても止めない
import { afterEach, describe, expect, it, vi } from 'vitest';
import { gaId, initAnalytics, track } from '../src/analytics';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('計測', () => {
  it('イベントと属性をそのまま GA4 に送る（答えは番号だけ）', () => {
    const gtag = vi.fn();
    vi.stubGlobal('window', { gtag });
    track('answer', { q: 3, option: 2 });
    track('save', { format: 'postcard', type: 'wolf' });
    expect(gtag).toHaveBeenNthCalledWith(1, 'event', 'answer', { q: 3, option: 2 });
    expect(gtag).toHaveBeenNthCalledWith(2, 'event', 'save', { format: 'postcard', type: 'wolf' });
  });

  it('GA4 を読み込めていない・失敗しても例外を出さない', () => {
    vi.stubGlobal('window', {});
    expect(() => track('retry', {})).not.toThrow();
    vi.stubGlobal('window', {
      gtag: () => {
        throw new Error('blocked');
      },
    });
    expect(() => track('main_app_click', { target: 'portal', from: 'card' })).not.toThrow();
  });

  it('VITE_GA_ID が空なら GA4 は読み込まない', () => {
    expect(gaId()).toBe('');
    const append = vi.fn();
    vi.stubGlobal('window', {});
    vi.stubGlobal('document', { head: { append }, createElement: () => ({}) });
    initAnalytics();
    expect(append).not.toHaveBeenCalled();
  });
});
