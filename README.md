# Ink2IQ

ドキュメントをアップロードするだけで、AIが自動的にクイズを生成するWebアプリケーションです。

## 機能

- **ドキュメントアップロード**: PDF, DOCX, TXT, MD ファイルに対応
- **テキスト自動抽出**: アップロードされたドキュメントからテキストを自動抽出
- **AI クイズ生成**: Claude API を使用して、ドキュメントの内容に基づいたクイズを自動生成
- **インタラクティブなクイズ UI**: 4択問題と○×問題をサポート
- **即時フィードバック**: 回答後に正解と解説を表示
- **スコア表示**: クイズ完了後に成績を表示

## セットアップ

### 1. 依存関係のインストール

```bash
npm install
```

### 2. 環境変数の設定

`.env.example` をコピーして `.env` を作成し、Anthropic API キーを設定します。

```bash
cp .env.example .env
```

`.env` ファイルを編集して API キーを設定:

```
ANTHROPIC_API_KEY=your-api-key-here
```

API キーは [Anthropic Console](https://console.anthropic.com/) から取得できます。

### 3. 開発サーバーの起動

```bash
npm run dev
```

ブラウザで [http://localhost:3000](http://localhost:3000) を開きます。

## 使い方

1. トップページでドキュメント（PDF, DOCX, TXT, MD）をドラッグ＆ドロップまたは選択してアップロード
2. テキストが抽出されたら、問題数（3問, 5問, 10問）を選択
3. 「クイズを生成する」ボタンをクリック
4. 生成されたクイズに回答し、スコアを確認

## 技術スタック

- [Next.js](https://nextjs.org/) 14 (App Router)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Claude API](https://docs.anthropic.com/) (Anthropic)
- [pdf-parse](https://www.npmjs.com/package/pdf-parse) (PDF テキスト抽出)
- [mammoth](https://www.npmjs.com/package/mammoth) (DOCX テキスト抽出)
