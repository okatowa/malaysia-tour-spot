# ジャランジャラン・マレーシア（マレーシア周遊ルートプランナー）

日数・空港・行きたい州・旅の目的を選ぶと、AI（Claude）がマレーシアの「都市の周り方」を3案提案するウェブサイトです。

## 構成

```
docs/      ウェブサイト本体（GitHub Pages で公開する静的サイト）
  index.html     条件入力ページ
  result.html    ルート提案ページ
  js/config.js   API の URL を書く設定ファイル
worker/    Claude API を呼び出す中継API（Cloudflare Workers）
.github/workflows/deploy-worker.yml   worker/ を変更すると自動でデプロイ
```

Anthropic の API キーはブラウザに置くと誰でも見られてしまうため、Cloudflare Worker に置いて、サイトからはその Worker を呼び出します。

`docs/js/config.js` の `API_URL` が空のあいだは、サイトはデモ用のサンプル提案を表示します。

## 公開の手順

### 1. GitHub Pages（サイト）

1. リポジトリの **Settings → Pages** を開く
2. **Source** を「Deploy from a branch」、**Branch** を `main` / `/docs` にして Save
3. 数分後に `https://<ユーザー名>.github.io/<リポジトリ名>/` で公開される

### 2. Cloudflare Worker（AI API）

1. Cloudflare のアカウントを作る（無料プランで可）
2. Cloudflare の **My Profile → API Tokens → Create Token** で「Edit Cloudflare Workers」テンプレートからトークンを作る
3. Cloudflare ダッシュボードの右側などに出ている **Account ID** を控える
4. Anthropic Console（https://platform.claude.com/）で API キーを作る
5. GitHub リポジトリの **Settings → Secrets and variables → Actions** で、次の3つを登録する
   - `CLOUDFLARE_API_TOKEN`
   - `CLOUDFLARE_ACCOUNT_ID`
   - `ANTHROPIC_API_KEY`
6. `worker/wrangler.toml` の `ALLOWED_ORIGINS` を `https://<ユーザー名>.github.io` にする
7. GitHub の **Actions → Deploy API (Cloudflare Worker) → Run workflow** で実行
8. 成功すると `https://malaysia-route-api.<サブドメイン>.workers.dev` ができるので、その URL を `docs/js/config.js` の `API_URL` に書いて push する

## 費用と安全のための設定

- モデルは `claude-opus-5-5`。1回の提案で数円〜十数円程度の API 料金がかかります（条件の長さで変わります）。
- Worker は `ALLOWED_ORIGINS` に書いたサイトからの呼び出しだけを受け付け、1つの IP アドレスにつき60秒で5回までに制限しています。
- 想定外の請求を避けるため、Anthropic Console で月の利用上限（Spend limit）を設定しておくことをおすすめします。
- 拒否（refusal）が起きた場合に備えて、サーバー側のフォールバック（`fallbacks: "default"`）を有効にしています。

## ローカルで確認する

`docs/index.html` をブラウザで開けば動きます（API 未設定ならデモ表示）。
