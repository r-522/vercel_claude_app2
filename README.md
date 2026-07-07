# Claude チャットアプリ

Anthropic API (Claude) を使用した Next.js 16 + React 19 のストリーミングチャットアプリケーション。
4桁アクセスコード + JWTによる単一ユーザー認証で保護され、Vercelへのデプロイを前提としています。

## 機能

- **チャットモード**: Claudeとのストリーミング対話、画像添付、拡張思考、Web検索、モデル/努力レベル選択、ダークモード
- **コードモード**: GitHub OAuth連携、リポジトリ/ブランチ選択、ファイルをコンテキストにした対話、変更のレビューとプッシュ
- **タスク自動実行**: GitHubリポジトリの `.claude-tasks/tasks.json` にタスクを保存し、Vercel Cronまたは手動で実行

## セットアップ

```bash
npm install
cp .env.local.example .env.local
# .env.local を編集して環境変数を設定
npm run dev
```

## 環境変数

`.env.local.example` を参照してください。

| 変数名 | 必須 | 説明 |
| --- | --- | --- |
| `ANTHROPIC_API_KEY` | ✅ | console.anthropic.com で発行するAPIキー |
| `ACCESS_CODE` | ✅ | ログイン用の4桁の数字コード |
| `COOKIE_SECRET` | ✅ | JWT (HMAC-SHA256) 署名用の32文字以上のランダム文字列 |
| `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` | 任意 | コードモードで使用するGitHub OAuth Appの認証情報 |
| `CRON_SECRET` | 任意 | `/api/cron/*` エンドポイントを保護するシークレット |
| `GITHUB_PAT` / `TASKS_REPO` / `TASKS_BRANCH` | 任意 | タスクCron実行用のGitHub Personal Access Tokenと対象リポジトリ/ブランチ |

## コマンド

- `npm run dev`: 開発サーバー起動
- `npm run build`: 本番ビルド
- `npm run type-check`: TypeScriptの型チェック
- `npm run lint`: ESLintによる静的解析

## デプロイ

Vercelにリポジトリを接続し、上記の環境変数をプロジェクト設定に登録してください。
`vercel.json` にCron設定(タスク自動実行・レート制限クリーンアップ)が含まれています。

## セキュリティ設計

- アクセスコードの検証はレート制限 → リクエスト解析 → 環境変数読み込み → コード比較の順で行い、タイミング攻撃を防止
- 認証失敗は理由によらず統一メッセージ(401)を返しユーザー列挙を防止
- JWTはHS256のみ許可、HttpOnly/SameSite=Lax/(本番)Secure Cookieでセッション管理
- 画像添付はJPEG/PNG/GIF/WEBPのみ許可(SVGは拒否)、クライアント/サーバー双方でサイズ制限
- Markdownは`react-markdown`のみでレンダリングし、`dangerouslySetInnerHTML`や`rehype-raw`は使用しない
- クライアント指定のモデル/努力レベルはサーバー側でホワイトリスト検証しフォールバック
- 各保護APIルートはミドルウェアに加えて`verifyAuthCookie`を個別に呼び出す多層防御
