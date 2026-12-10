// data/ の確かめと、タイプの出る割合（全16,384通り）。使い方：node validate.mjs > validate_result.md
import fs from 'node:fs';
import { judge, allAnswers } from './scoring.mjs';
const load = (p) => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), 'utf8'));
const C = load('../src/data/config.json'), J = load('../src/data/i18n/ja.json');
let ok = true;
const check = (cond, msg) => { console.log(`${cond ? 'OK ' : '★NG'} ${msg}`); if (!cond) ok = false; };
console.log('<!-- node validate.mjs の出力（2026-12-07） -->\n# 確かめの結果\n\n## 1. データの検査');
const T = C.types.map((t) => t.id);
check(C.questions.length === 7 && C.questions.every((q) => q.options.length === 4), '7問・全問4択');
check(C.questions.every((q) => J.questions[q.id]?.text && q.options.every((o) => J.questions[q.id].options[o.id])), '質問と選択肢の文がある');
check(C.questions.every((q) => q.options.every((o) => Object.keys(o.points).length > 0 && Object.keys(o.points).every((t) => T.includes(t)))), 'どの選択肢にも点があり、点のタイプが8タイプのどれか');
check(T.length === 8 && T.every((t) => J.types[t] && J.typeLines[t]), '8タイプに名前とひとこと');
check(C.cards.length === 3 && C.cards.every((c) => { const q = C.questions.find((x) => x.id === c.fromQuestion); return q && q.options.every((o) => J.cards[c.id][o.id]); }), 'ふりかえりカード3枚が、元の質問の4つの答えすべてに文を持つ');
check(C.resolutions.length === 4 && C.resolutions.every((r) => J.resolutions[r]), '抱負4つ');
check(C.cardSizes.landscape.w === 1200 && C.cardSizes.landscape.h === 675 && C.cardSizes.postcard.w === 1181 && C.cardSizes.postcard.h === 1748, '年賀状の大きさ：横長1200×675・はがき1181×1748');
check(C.nameInput === false && C.sounds.enabledByDefault === false, '名前の入力なし・音は最初は鳴らさない');
check(C.links.portal.startsWith('https://app-lab-rust.vercel.app'), 'まとめサイトのリンク');
const all = JSON.stringify(J);
check(!/Spotify|Wrapped/i.test(all), '画面の文言に Spotify・Wrapped の名前がない');

console.log('\n## 2. タイプの出る割合（全16,384通り）\n\n| タイプ | 通り | 割合 |\n| --- | --- | --- |');
const c = {}; let n = 0;
for (const a of allAnswers(7, 4)) { n++; const t = judge(a, C.questions, C.types).type; c[t] = (c[t] || 0) + 1; }
for (const t of T) console.log(`| ${J.types[t]} | ${c[t] || 0} | ${(((c[t] || 0) / n) * 100).toFixed(1)}% |`);
console.log('');
check(T.every((t) => (c[t] || 0) / n >= 0.08 && (c[t] || 0) / n <= 0.18), 'どのタイプも 8〜18% に収まる');

console.log('\n## 3. 答えの例');
const ex = (label, a) => { const r = judge(a, C.questions, C.types); console.log(`- ${label}：${a.map((x, i) => J.questions[C.questions[i].id].options[C.questions[i].options[x].id]).join('／')} → **${J.types[r.type]}**`); return r.type; };
ex('毎日見て暴落で買い増し', [0, 1, 0, 0, 0, 3, 0]);
const t1 = ex('ほぼ見ない積立派', [3, 2, 3, 1, 0, 0, 3]);
const t2 = ex('暴落で売った', [0, 0, 2, 0, 2, 1, 2]);
const t3 = ex('まだ始めていない', [3, 3, 3, 3, 1, 3, 3]);
check(t1 === 'gachiho' && t2 === 'panic' && t3 === 'lost', '代表的な答えが、ねらったタイプになる（ガチホ・狼狽・迷える子羊）');
console.log(`\n結果：${ok ? 'すべて OK' : '★ NG あり'}`);
process.exit(ok ? 0 : 1);
