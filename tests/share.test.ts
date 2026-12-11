// T-04 投稿文と年賀状の文（設計書 7.1）：タイプ名・ひとこと・抱負が入る
import { describe, expect, it } from 'vitest';
import { config } from '../src/data';
import { nengajoTexts } from '../src/share/nengajo';
import { fileName, shareText, xIntentUrl } from '../src/share/share';
import { t } from '../src/i18n';

describe('T-04 投稿文と年賀状の文', () => {
  it('投稿文にタイプ名とハッシュタグが入る（決定 #9 の文のまま）', () => {
    expect(shareText('gachiho')).toBe('2026年の私は『眠れるガチホひつじ』でした。今年もよろしくお願いします #株クラ年賀状');
  });

  it('8タイプすべてで、投稿文と年賀状にタイプ名・ひとこと・抱負が入る', () => {
    for (const { id } of config.types) {
      for (const r of config.resolutions) {
        const tx = nengajoTexts({ type: id, resolution: r });
        expect(tx.name).not.toMatch(/types\./);
        expect(tx.line).not.toMatch(/typeLines\./);
        expect(tx.resolution).not.toMatch(/resolutions\./);
        expect(tx.resolution.startsWith('今年の抱負：')).toBe(true);
        expect(shareText(id)).toContain(tx.name.slice(1, -1));
      }
    }
  });

  it('年賀状のあいさつ・年・ハッシュタグ・注意書き', () => {
    const tx = nengajoTexts({ type: 'lost', resolution: 'r_nisa' });
    expect(tx.greeting.join('')).toBe('あけましておめでとうございます');
    expect(tx.year).toBe('2027');
    expect(tx.name).toBe('「迷える子羊」');
    expect(tx.line).toBe('今年こそ、柵の外へ');
    expect(tx.resolution).toBe('今年の抱負：新NISA枠を埋める');
    expect(tx.hashtag).toBe('#株クラ年賀状');
    expect(tx.note).toBe('ネタです。投資は自己責任で');
  });

  it('X の投稿画面の URL に投稿文と作品の URL が入る（空白は %20）', () => {
    const u = new URL(xIntentUrl(shareText('wolf'), 'https://example.com/'));
    expect(u.origin + u.pathname).toBe('https://x.com/intent/post');
    expect(u.searchParams.get('text')).toBe('2026年の私は『羊の皮をかぶった狼』でした。今年もよろしくお願いします #株クラ年賀状');
    expect(u.searchParams.get('url')).toBe('https://example.com/');
    expect(xIntentUrl('a b', 'u')).toContain('a%20b');
  });

  it('保存する画像のファイル名は形ごと', () => {
    expect(fileName('landscape')).toBe('kabukura-nengajo-landscape.png');
    expect(fileName('postcard')).toBe('kabukura-nengajo-postcard.png');
  });

  it('プライバシー（U3・2026-12-11 決定）：書いた抱負を送らないこと、Vercel Analytics だけを使うことを書く', () => {
    const body = t('privacy.body');
    expect(body).toContain('自分で書いた抱負');
    expect(body).toContain('Vercel Analytics');
    expect(body).not.toMatch(/Google|GA4/);
    expect(body.split('\n')).toHaveLength(4);
  });
});
