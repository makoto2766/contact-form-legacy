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
npx vitest run -t "フォームのタイトルが表示される"
```

## 技術スタック

- React 19 + Vite 7（JavaScript / JSX、TypeScript は未使用）
- Vitest 4 + Testing Library + jsdom
  - Vitest の設定は `vite.config.js` の `test` に同居（`globals: true` のため `describe`/`test`/`expect` は import 不要）
  - `src/setupTests.js` で `@testing-library/jest-dom/vitest` を読み込み済み（`toBeInTheDocument` 等が使える）
- ESLint 9 flat config（`eslint.config.js`）。`no-unused-vars` は大文字・`_` 始まりの変数を除外

## アーキテクチャ

アプリ本体はすべて `src/App.jsx` の単一コンポーネント `App` に集約されている。

- **状態**: `name` / `email` / `message` / `errors` を個別の `useState` で管理
- **画面遷移**: ルーターは使わず、`isConfirm` と `isSubmitted` の2つのフラグで早期 return して3画面を切り替える
  1. 入力画面（デフォルト）→ フォーム送信で `validate()` が通れば確認画面へ
  2. 確認画面（`isConfirm`）→「戻る」で入力画面、「送信する」で完了画面
  3. 完了画面（`isSubmitted`）→「新しいお問い合わせ」で全 state をリセット
- **バリデーション**: `validate()` 内にベタ書き。名前 2〜50文字、メールは `@` と `.` を含むかのみ判定、お問い合わせ内容 10〜1000文字。エラーは `errors` オブジェクトにフィールド名キーで格納
- **送信処理**: モック（`console.log` のみ。API 通信なし）
- **スタイル**: `src/App.css`（クラス名ベース）と `src/index.css`。完了画面のボタンに一部インラインスタイルあり
