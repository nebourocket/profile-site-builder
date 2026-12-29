# はじめまして

入力するだけで、自分のプロフィールサイトを作れるWebアプリです。

- 左のフォームに入力すると、右のプレビューにすぐ反映されます(スマホではタブで切り替え)。
- テンプレートは「名刺」「縦組み」「ポスター」の3種類。色は自由に変えられます。
- 「サイトを書き出す」で、公開できる `index.html` を1つダウンロードします。画像もこのファイルに入ります。
- 入力内容はブラウザに自動保存され、サーバーには送信されません。「データを保存」で `profile.json` に控えを取り、別の端末で読み込めます。

書き出したサイトとアプリの文字は Google Fonts を読み込みます。オフラインでは端末の標準フォントで表示します。

## 開発

Node.js 22 以降が必要です。

```bash
npm install
npm run dev
```

| コマンド | 内容 |
| --- | --- |
| `npm test` | テスト |
| `npm run build` | 型チェックと本番ビルド(`dist/`) |
| `npm run preview` | ビルド結果の確認 |

`dist/` は静的ファイルだけなので、どの静的ホスティングにも置けます。

## 検索エンジン向けの設定

公開URLは `index.html`、`guide/index.html`、`public/robots.txt`、`public/sitemap.xml` に書いてあります。別のURLで公開するときは、すべて置き換えてください。

## 構成

- `src/lib/profile.ts`: データの型、保存、読み込んだデータの検証
- `src/lib/render.ts`: プロフィールからサイトのHTMLを作る
- `src/lib/templates.ts`: テンプレートごとのCSSとフォント
- `src/components/`: 編集フォームとプレビュー

テンプレートを増やすには、`profile.ts` の `TEMPLATES`、`templates.ts` のCSSとフォント、`styles.css` の `.thumb-<id>` を追加します。
