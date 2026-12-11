# 株クラ年賀状メーカー（Kabukura Nengajo Maker）

2026年の投資を7問でふりかえると、その人の「投資タイプのひつじ」の年賀状（2027年・未年）ができるブラウザツール（BAKA-121）。

- 進捗：[docs/ロードマップ.md](docs/ロードマップ.md)
- 設計：`C:\Users\Sho\Development\design\BAKA-121_株クラ年賀状メーカー\`（要件定義書・設計書・data・sim）

## 開発
Node.js 24 以降。

```
npm install
npm run dev        # 開発サーバー
npm test           # テスト
npm run build      # 型チェック＋ビルド（dist/）
```

- 質問・点数表・タイプ・カード・抱負・設定は `src/data/` の JSON で持つ
- ひつじの絵：元の絵は `art/raw/<タイプID>.jpg`。`python tools/art/process.py` で切り抜いて `public/img/<タイプID>.webp` を作る（絵ごとの設定はスクリプトの `SETTINGS`）
- OGP の画像：`npm run dev` とブラウザ（`--remote-debugging-port=9335`）を起動してから `node tools/og.mjs`
- バージョンは `package.json` の `version` で持ち、スタート画面の右上に出る

ネタです。投資の助言ではありません。投資は自己責任で。
