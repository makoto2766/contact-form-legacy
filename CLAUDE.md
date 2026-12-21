# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## プロジェクト概要

「作って学ぶ Claude CodeによるAI駆動アプリ開発入門」第6章のハンズオン用サンプル。社内向けお問い合わせフォームを「退職した先輩から引き継いだレガシーコード」という設定で、**意図的に改善の余地を残した状態**で書かれている。Claude Code を使って段階的にリファクタリングしていくことが目的。

想定されている改善ポイント（git 履歴上の旧 README より）:
- テストがほとんどない → テスト拡充
- 1ファイルに全部詰め込み → コンポーネント分割
- バリデーションがベタ書き → 関数化
- ドキュメントなし → README・JSDoc 追加

リファクタリング時は既存の挙動（画面遷移・バリデーションメッセージの文言）を変えないこと。

## コマンド

```bash
npm install          # 依存関係のインストール
npm run dev          # 開発サーバー起動（http://localhost:5173）
npm run build        # 本番ビルド（dist/）
npm run lint         # ESLint
npm test             # Vitest を1回実行（watch なし）

# 単一ファイル / 単一テストの実行
npx vitest run src/App.test.jsx
npx vitest run src/utils/validation.test.js
npx vitest run -t "フォームのタイトルが表示される"
```

## 技術スタック

- React 19 + Vite 7（JavaScript / JSX、TypeScript は未使用）
- Vitest 4 + Testing Library + jsdom
  - Vitest の設定は `vite.config.js` の `test` に同居（`globals: true`）。ただし ESLint は vitest のグローバルを認識せず `no-undef` になるため、テストファイルでは `import { describe, test, expect, vi } from 'vitest'` のように明示的に import する
  - `src/setupTests.js` で `@testing-library/jest-dom/vitest` を読み込み済み（`toBeInTheDocument` 等が使える）
- ESLint 9 flat config（`eslint.config.js`）。`no-unused-vars` は大文字・`_` 始まりの変数を除外

## アーキテクチャ

役割ごとにファイルを分けている。状態は `App` だけが持ち、画面コンポーネントは props で受け取る。

```
src/
├── App.jsx                   # 状態管理と画面の切り替え
├── components/
│   ├── ContactForm.jsx       # 入力画面
│   ├── ConfirmScreen.jsx     # 確認画面
│   └── CompleteScreen.jsx    # 完了画面
├── utils/validation.js       # バリデーション（純粋関数）とエラー文言
└── api/submitContact.js      # 送信処理（モック）
```

- **状態（`App.jsx`）**: 入力値は `values`（`{ name, email, message }`）の1つの `useState` にまとめ、ほかに `errors` / `isConfirm` / `isSubmitted` を持つ。初期値は `INITIAL_VALUES`
- **画面遷移（`App.jsx`）**: ルーターは使わず、`isConfirm` と `isSubmitted` の2つのフラグで早期 return して3画面を切り替える（`isSubmitted` を先に判定）
  1. 入力画面（デフォルト）→「確認画面へ」で `validateContact()` が通れば確認画面へ。通らなければ `errors` を表示して残る
  2. 確認画面（`isConfirm`）→「戻る」で入力画面（入力値は残る）、「送信する」で `submitContact()` を呼んで完了画面
  3. 完了画面（`isSubmitted`）→「新しいお問い合わせ」で全 state を初期化
- **画面コンポーネント（`components/`）**: 表示と操作の受け付けだけを担当し、state は持たない。操作は `onChange` / `onSubmit` / `onBack` / `onReset` のコールバックで `App` に伝える
- **バリデーション（`utils/validation.js`）**: React に依存しない純粋関数
  - `validateName` / `validateEmail` / `validateMessage`: エラーメッセージか `undefined` を返す
  - `validateContact`: エラーのあるフィールドだけを含むオブジェクト（`ContactErrors`）を返す。`isValid` で空かどうかを判定する
  - 条件: 名前 2〜50文字、メールは `@` と `.` を含むかのみ判定、お問い合わせ内容 10〜1000文字。文字数制限とエラー文言は同ファイルの定数（`ERROR_MESSAGES` など）
  - 型 `ContactInput` / `ContactErrors` は JSDoc の `@typedef` で定義
- **送信処理（`api/submitContact.js`）**: モック（`console.log` のみ。API 通信なし）。API 通信を入れるときはこのファイルだけを差し替える
- **スタイル**: `src/App.css`（クラス名ベース）と `src/index.css`。完了画面のボタンに一部インラインスタイルあり

## テストルール

テストを追加・修正するときは以下に従うこと。

### 網羅性（正常系・異常系・境界値）

- 各機能について、**正常系**（期待どおり進む）と**異常系**（エラーになる）の両方を書く
- バリデーションは**境界値**を必ず含める。境界のすぐ内側とすぐ外側をセットで書く
  - 名前: 1文字（エラー）/ 2文字（OK）/ 50文字（OK）/ 51文字（エラー）
  - お問い合わせ内容: 9文字（エラー）/ 10文字（OK）/ 1000文字（OK）/ 1001文字（エラー）
  - メール: 未入力 / `@` なし / `.` なし / 両方あり
- 未入力（空文字）のケースも各フィールドで書く
- エラーメッセージは**文言を完全一致で検証**する（文言を変えないことが前提なので、テストで固定する）
- 境界値の文字列は `'あ'.repeat(50)` のように `repeat` で作り、長さが一目でわかるようにする

### 可読性

- テスト名は日本語で「〜のとき、〜になる」の形で書き、何を検証しているか名前だけでわかるようにする
- 1つの `test` で検証する振る舞いは1つにする
- 本体は Arrange（準備）→ Act（操作）→ Assert（検証）の順に並べ、必要なら空行で区切る
- `describe` で画面やフィールドごとにまとめる（例: `describe('名前のバリデーション')`）
- 要素は利用者に見えるもので取得する。優先順は `getByRole` → `getByLabelText` → `getByText`。`container.querySelector` やクラス名での取得はしない
  - ラベルには `*`（必須マーク）が含まれるため、`getByLabelText(/お名前/)` のように正規表現を使う

### 独立性

- 各テストは単独でも、どの順番で実行しても通るようにする（`npx vitest run -t "<テスト名>"` で1件だけ実行して確認できること）
- テストごとに `render(<App />)` し直し、前のテストの状態に依存しない
- テスト間で変数を共有して書き換えない。共通の値は定数か、毎回新しく作るヘルパー関数で用意する
- スパイやモックは `afterEach(() => vi.restoreAllMocks())` で元に戻す

### 保守性

- 何度も出てくる操作（フォーム入力、確認画面まで進める等）はヘルパー関数にまとめる（例: `fillForm({ name, email, message })`、`goToConfirm()`）
- 有効な入力値は1か所に定数としてまとめ、異常系ではそこから1フィールドだけ変える（例: `{ ...validInput, name: 'あ' }`）
- 内部実装（state の名前、`validate` 関数の存在、クラス名）ではなく、**画面に出る結果**を検証する。リファクタリングしてもテストを直さずに済むようにする
- バリデーションを純粋関数に切り出したら、その関数の単体テストと、画面を通した結合テストの両方を置く

### 状態遷移

画面遷移（入力 → 確認 → 完了）は次の流れをすべてテストする。遷移したことは、移った先の見出し（`入力内容の確認` / `送信完了` / `お問い合わせフォーム`）が出ていることと、元の画面の要素が消えていることで確かめる。

- 入力画面: バリデーションが通ると確認画面へ進む / 通らないと入力画面に残りエラーが表示される
- 確認画面: 入力した値がそのまま表示される
- 確認画面 →「戻る」: 入力画面に戻り、**入力していた値が残っている**
- 確認画面 →「送信する」: 完了画面へ進む
- 完了画面 →「新しいお問い合わせ」: 入力画面に戻り、**全フィールドが空で、エラーも出ていない**
- エラーを出したあと正しく直して再送信すると、確認画面へ進む

### モックの方針

- モックは最小限にする。React の state やコンポーネント内部の関数はモックせず、実際に描画して操作する
- 送信処理は今は `console.log` だけなので、`vi.spyOn(console, 'log').mockImplementation(() => {})` で出力を抑え、送信データ（`{ name, email, message }`）で呼ばれたことを検証する
- 送信処理は `src/api/submitContact.js` に分けてある。将来 API 通信を入れたら、結合テストではこのモジュールだけをモックする（`vi.mock('./api/submitContact')`）。`fetch` を直接モックするのは最後の手段にする
- ユーザー操作は `fireEvent` を使う（`@testing-library/user-event` は未導入。導入したらそちらを優先する）

## ドキュメントルール

コードを追加・変更するときは、以下のドキュメントもあわせて整えること。

### JSDoc

- 新しく追加する関数・コンポーネントには、必ず JSDoc コメントを付ける。既存のものを変更したときは、JSDoc も実装に合わせて直す
- 1行目に「何をするか」を書く。必要なら空行を挟んで、呼ばれるタイミングや注意点を書く
- 引数は `@param`、戻り値は `@returns` で書く。コンポーネントは props を `@param {Object} props` と `@param {型} props.名前 - 説明` の形で1つずつ書く
- 入力値やエラーの型は、`utils/validation.js` で定義した `ContactInput` / `ContactErrors` を `import('...')` で参照し、同じ型を重複して定義しない
- 実装を読めばわかることの言い換えではなく、「なぜそうするか」「どう振る舞うか」を書く（例: 「戻る」で入力画面に戻っても値を残す）

### README.md と CLAUDE.md

- README.md と CLAUDE.md は常に最新の状態に保つ。コードの変更と同じコミット（または同じプルリクエスト）で更新する
- 次の変更をしたときは、README.md を見直す
  - ファイル・ディレクトリの追加・移動・削除 →「ディレクトリ構成」
  - npm スクリプトや必要な環境の変更 →「セットアップ」
  - テストファイルの追加やテストの実行方法の変更 →「テスト」
  - 機能やバリデーション条件の変更 →「機能」
- 次の変更をしたときは、CLAUDE.md を見直す
  - 構成や状態管理・画面遷移の仕組みの変更 →「アーキテクチャ」
  - コマンドや技術スタックの変更 →「コマンド」「技術スタック」
  - テストやドキュメントの進め方を変えたとき → 該当するルールの節
- README.md は利用者・開発者向けの説明、CLAUDE.md は Claude Code 向けの作業ルールとする。同じ内容を両方に詳しく書かず、詳細はどちらか一方に置いてもう一方から参照する
