// OGP の画像（public/og-default.png・1200×630）を作る。年賀状の見本（眠れるガチホひつじ・横長）を描いて縮める
// 使い方：npm run dev（5181番）と、Edge か Chrome を --remote-debugging-port=9335 で起動してから
//   node tools/og.mjs
import fs from 'node:fs';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const tabs = await (await fetch('http://127.0.0.1:9335/json')).json();
const ws = new WebSocket(tabs.find((t) => t.type === 'page').webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r));
let id = 0;
const pending = new Map();
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data);
  pending.get(m.id)?.(m);
});
const send = (method, params = {}) =>
  new Promise((r) => {
    const i = ++id;
    pending.set(i, r);
    ws.send(JSON.stringify({ id: i, method, params }));
  });
const ev = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result.result.value;

await send('Page.navigate', { url: 'http://localhost:5181/' });
await wait(2000);
const url = await ev(`(async () => {
  const m = await import('/src/share/nengajo.ts');
  const card = document.createElement('canvas');
  await m.renderNengajo(card, { format: 'landscape', type: 'gachiho', resolution: 'r_nolook' });
  const og = document.createElement('canvas');
  og.width = 1200; og.height = 630;
  const ctx = og.getContext('2d');
  ctx.fillStyle = '#c4302b';
  ctx.fillRect(0, 0, 1200, 630);
  const h = 630 - 30, w = Math.round(h * 1200 / 675);
  ctx.drawImage(card, (1200 - w) / 2, 15, w, h);
  return og.toDataURL('image/png');
})()`);
fs.writeFileSync(new URL('../public/og-default.png', import.meta.url), Buffer.from(url.split(',')[1], 'base64'));
console.log('public/og-default.png');
ws.close();
