# contact-form-legacy

社内向けのお問い合わせフォームです。名前・メールアドレス・お問い合わせ内容を入力し、確認画面を経て送信します。

「作って学ぶ Claude CodeによるAI駆動アプリ開発入門」第6章のハンズオン用サンプル（[tomada1114/contact-form-legacy](https://github.com/tomada1114/contact-form-legacy)）をもとに、Claude Code を使ってリファクタリングしています。

## 機能

- 名前・メールアドレス・お問い合わせ内容の入力
- 入力バリデーション
  - お名前: 必須、2〜50文字
  - メールアドレス: 必須、`@` と `.` を含むこと
  - お問い合わせ内容: 必須、10〜1000文字
- 確認画面（「戻る」で入力内容を保ったまま入力画面へ）
- 送信処理（モック。送信データをコンソールに出力するだけで、API 通信はしない）

画面は 入力画面 → 確認画面 → 完了画面 の順に進みます。完了画面の「新しいお問い合わせ」を押すと、空の入力画面に戻ります。

## 技術スタック

- React 19
- Vite 7
- Vitest 4 + Testing Library + jsdom
- ESLint 9

## セットアップ

### 必要な環境

- Node.js 20.19 以上、または 22.12 以上（Vite 7 の要件）
- npm

### 手順

```bash
# リポジトリをクローン
git clone https://github.com/makoto2766/contact-form-legacy.git
cd contact-form-legacy

# 依存関係をインストール
npm install

# 開発サーバーを起動
npm run dev
```

ブラウザで http://localhost:5173 を開くと、フォームが表示されます。

### その他のコマンド

| コマンド | 内容 |
|---|---|
| `npm run dev` | 開発サーバーを起動する |
| `npm run build` | 本番用にビルドする（`dist/` に出力） |
| `npm run preview` | ビルド結果をローカルで確認する |
| `npm run lint` | ESLint でコードをチェックする |
| `npm test` | テストを実行する |

## ディレクトリ構成

```
contact-form-legacy/
├── index.html                  # エントリーの HTML
├── package.json
├── vite.config.js              # Vite と Vitest の設定
├── eslint.config.js            # ESLint の設定
├── public/                     # そのまま配信する静的ファイル
└── src/
    ├── main.jsx                # React の起動処理
    ├── App.jsx                 # 入力値・エラーの状態管理と画面の切り替え
    ├── App.css                 # フォームのスタイル
    ├── index.css               # 全体のスタイル
    ├── App.test.jsx            # 画面を通した結合テスト
    ├── setupTests.js           # テストの共通設定（jest-dom の読み込み）
    ├── components/             # 画面ごとのコンポーネント
    │   ├── ContactForm.jsx     # 入力画面
    │   ├── ConfirmScreen.jsx   # 確認画面
    │   └── CompleteScreen.jsx  # 完了画面
    ├── utils/
    │   ├── validation.js       # バリデーション関数とエラーメッセージ
    │   └── validation.test.js  # バリデーションの単体テスト
    ├── api/
    │   ├── submitContact.js    # 送信処理（現在はモック）
    │   └── submitContact.test.js
    └── assets/                 # 画像などの素材
```

### 役割の分け方

- **`App.jsx`** は状態（入力値・エラー・どの画面か）を持ち、画面の切り替えだけを担当します。
- **`components/`** の各画面は、表示と操作の受け付けだけを担当します。状態は持たず、props で受け取ります。
- **`utils/validation.js`** は React に依存しない純粋関数です。入力値を受け取り、エラーのあるフィールドだけを含むオブジェクトを返します。
- **`api/submitContact.js`** は送信処理です。API 通信を入れるときは、このファイルだけを差し替えます。

## テスト

### 実行方法

```bash
# すべてのテストを1回実行する
npm test

# ファイルを指定して実行する
npx vitest run src/App.test.jsx
npx vitest run src/utils/validation.test.js

# テスト名で絞り込んで実行する（部分一致）
npx vitest run -t "51文字のとき"

# ファイルを変更するたびに自動で再実行する（watch モード）
npx vitest
```

### テストの構成

| ファイル | 種類 | 内容 |
|---|---|---|
| `src/App.test.jsx` | 結合テスト | 実際に画面を描画・操作して、画面遷移・バリデーションの表示・送信データを確かめる |
| `src/utils/validation.test.js` | 単体テスト | バリデーション関数の戻り値を、境界値を含めて確かめる |
| `src/api/submitContact.test.js` | 単体テスト | 送信処理が送信データを出力することを確かめる |

### テストの書き方

テストを追加・修正するときのルールは [CLAUDE.md](./CLAUDE.md) の「テストルール」にまとめています。主なポイントは次のとおりです。

- バリデーションは境界値（例: 名前の1文字 / 2文字 / 50文字 / 51文字）を必ずセットで書く
- エラーメッセージは文言を完全一致で確かめる
- 要素は `getByRole` → `getByLabelText` → `getByText` の順で、利用者に見えるもので取得する
- 内部実装ではなく画面に出る結果を確かめ、リファクタリングしてもテストを直さずに済むようにする

## ライセンス

MIT
