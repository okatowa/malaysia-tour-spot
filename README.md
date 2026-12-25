# ジャランジャラン・マレーシア（マレーシア周遊ルートプランナー）

日数・空港・行きたい州・旅の目的を選ぶと、AIがマレーシアの「都市の周り方」を3案提案するウェブサイトです。

## 構成

```
docs/      ウェブサイト本体（GitHub Pages で公開する静的サイト）
  index.html     ホーム（各コンテンツへの入り口）
  planner.html   AIルート提案の条件入力ページ
  soon.html      準備中のコンテンツ用ページ（js/sections.js で一覧を管理）
  result.html    ルート提案ページ
  js/config.js   API の URL を書く設定ファイル
worker/    AIを呼び出す中継API（Cloudflare Workers + Workers AI）
.github/workflows/deploy-worker.yml   worker/ を変更すると自動でデプロイ
```

AI には Cloudflare Workers AI（無料枠: 1日10,000 Neurons）を使います。無料枠を超えるとその日は止まるだけで、課金はされません（Workers 無料プランの場合）。枠は毎日 0:00 UTC（日本時間 9:00）にリセットされます。

`docs/js/config.js` の `API_URL` が空のあいだは、サイトはデモ用のサンプル提案を表示します。

## 公開の手順

### 1. GitHub Pages（サイト）

1. リポジトリの **Settings → Pages** を開く
2. **Source** を「Deploy from a branch」、**Branch** を `main` / `/docs` にして Save
3. 数分後に `https://okatowa.github.io/malaysia-tour-spot/` で公開される

### 2. Cloudflare Worker（AI API）

1. Cloudflare のアカウントを作る（無料プランで可）
2. ダッシュボードの **Workers & Pages** を一度開き、`〇〇.workers.dev` のサブドメインを決める
3. **My Profile → API Tokens → Create Token** で「Edit Cloudflare Workers」テンプレートを使い、権限に **Account / Workers AI / Edit** を追加してトークンを作る
4. **Account ID** を控える
5. GitHub リポジトリの **Settings → Secrets and variables → Actions** で次の2つを登録する
   - `CLOUDFLARE_API_TOKEN`
   - `CLOUDFLARE_ACCOUNT_ID`
6. GitHub の **Actions → Deploy API (Cloudflare Worker) → Run workflow** で実行
7. 成功すると `https://malaysia-route-api.<サブドメイン>.workers.dev` ができるので、その URL を `docs/js/config.js` の `API_URL` に書いて push する

## 設定の変更

- **モデル**: `worker/wrangler.toml` の `AI_MODEL`。JSON Mode に対応したモデルを選んでください（[対応モデル一覧](https://developers.cloudflare.com/workers-ai/features/json-mode/)）。
- **連続リクエストの制限**: 同じファイルの `[[ratelimits]]`（いまは1つのIPにつき60秒で5回まで）。
- **呼び出しを許可するサイト**: 同じファイルの `ALLOWED_ORIGINS`。

## ローカルで確認する

`docs/index.html`（ホーム）をブラウザで開けば動きます（API 未設定ならデモ表示）。
