# 単位換算トレーニング

日本の小学生向けの単位換算ゲームです。純静的サイトなので、そのまま GitHub Pages に公開できます。

## ローカルプレビュー

ブラウザで `index.html` を開けば表示できます。

## 週間ランキング（任意）

公開版は Cloudflare Workers と D1 に接続します。ローカルでは端末内だけに記録します。
別の環境では ranking.js の公開元と index.html の data-endpoint を変更してください。
以下は Node.js で別途ホストする場合の手順です。GitHub Pages とは別に
Node.js 24 と永続ディスクを備えたサーバーに `ranking-server.cjs` と `rank-data.js` を配置します。

1. `node ranking-server.cjs` で起動します。標準では 127.0.0.1:8787 で待ち受けます。
2. HTTPS のリバースプロキシから `/ranking` に転送します。公開時にはリクエスト数の制限を設定してください。
3. `index.html` 内の `data-endpoint=""` に API の完全な HTTPS URL（末尾は `/ranking`）を設定します。

環境変数 `RANK_ORIGIN` は許可するフロントのオリジン（既定は https://bwc-0xjj.github.io）、
`HOST` と `PORT` は待受先、`RANK_DB` は SQLite ファイルの絶対パスです。
DB は公開ディレクトリの外に置いてください。既定ではホームディレクトリの study-rank.sqlite です。

参加するとブラウザごとのランダムな識別子、ニックネーム番号、週と正解数を送信します。
サーバーには識別子のハッシュを保存し、前週の記録は週替わり後に削除します。
上位20件と自分の順位を表示します。公開 API を知っている人は一覧を閲覧できます。
端末の自己申告によるスコアで、不正防止や本人認証の機能はありません。
サイトデータを消す前にランキングから抜けてください。

ローカルサーバーで見る場合は、プロジェクトフォルダで次を実行します。

```powershell
python -m http.server 8080
```

そのあと `http://localhost:8080` にアクセスします。

## GitHub Pages に公開

1. このフォルダを GitHub リポジトリに push します。
2. リポジトリの `Settings` を開きます。
3. `Pages` に入ります。
4. Source は `Deploy from a branch` を選びます。
5. Branch は `main`、フォルダは `/root` を選びます。
6. 保存後、GitHub Pages の URL が作られるまで待ちます。

## 題材を増やす

題材データは `content/units.js` の `window.LEARNING_TOPICS` にあります。

```js
["1 m", "100 cm", "メートルをセンチメートルにするときは 100 をかける"]
```

別の学習内容を増やすときは、この形式でテーマと問題を追加します。
