# インストール（ホーム画面に追加）— 本番 v1.68

Android の Chrome で、このアプリのページ（https://akiyamanx.github.io/hw-site-drawing/ ）を開き、ホーム画面の「ホーム画面に追加」を押すか、ブラウザ右上のメニューから「アプリをインストール」または「ホーム画面に追加」を押します。

iPhone の Safari では、下の四角と矢印のボタン（共有）から「ホーム画面に追加」を選びます。

名前は「COCOMI現調図」（短い名前は「現調図」）です。アイコンはティール地に白い「C」です。

お試し版（https://akiyamanx.github.io/hw-site-drawing-staging/ ）とは別のアプリ・別のデータです。本番を入れたあと、お試し版が不要なら、お試し版だけアンインストールして大丈夫です（本番の図面は消えません）。

## 中身
- `manifest.webmanifest`: 名前、`id` と `scope` と `start_url` はこのリポのパス（`/hw-site-drawing/`）、`display: standalone`、192/512 のアイコンと maskable、テーマ色 `#0a9396`。
- `sw.js`（サービスワーカー）:
  - 扱うのは、このフォルダの中の同じオリジンの GET だけ。別オリジンや POST、認証付き通信には触れません。登録の scope もこのフォルダだけなので、同じ `akiyamanx.github.io` のお試し版や他のアプリ（見積り・業務Pro）には効きません。
  - HTML・JS・manifest・アイコン・オープニングは、いつもネットを先に見ます。ネットに届かないときだけ、控えを使います。
  - 控えの名前は `hwdraw-<版>`（今は `hwdraw-v1.68`）。起動時に、この名前で始まる古い版の控えだけ消します（お試し版の `hwdraw-stg-…` や他アプリの控えは触りません）。
- 保存データ（IndexedDB `HWGenchoDrawDB`）は、サービスワーカーもインストールも触りません。

## 確認の方法
`tests/pwa-sw.cjs`、`tests/e2e/pwa-e2e.js`、既存の `tests/e2e/home-e2e.js` と `tests/e2e/opening-e2e.js`。

## アイコン
`node tools/make-icons.js prod`（帯なし）。お試し版は `node tools/make-icons.js staging`（橙の帯つき）。
