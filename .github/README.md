# GitHub Copilot Workspace 構成

このディレクトリには、GitHub Copilot のエージェントベース開発をサポートする設定ファイルが含まれています。

## ディレクトリ構造

```
.github/
├── copilot-instructions.md    # RL (Rules): エージェントの基本ルール
├── agents/                     # WF (Workflows): エージェント定義
│   ├── gas-developer.agent.md
│   ├── gas-tester.agent.md
│   └── documentation-writer.agent.md
├── skills/                     # SK (Skills): 特定のスキル定義
│   ├── gas-deployment.md
│   ├── sheets-operations.md
│   ├── drive-operations.md
│   ├── gmail-operations.md
│   └── gas-testing.md
└── README.md                   # このファイル
```

## 構成要素

### RL (Rules) - ルール
**ファイル**: [`copilot-instructions.md`](copilot-instructions.md)

エージェントの性格、コーディング規約、思考プロセスを定義します。
- コーディングスタイル
- 命名規則
- GAS 固有のベストプラクティス
- 品質基準

### WF (Workflows) - ワークフロー
**ディレクトリ**: `agents/`

複数のエージェント間の処理フローと引継ぎを定義します。

#### エージェント一覧
1. **gas-developer**: GAS コードの実装担当
2. **gas-tester**: テストとバグ検証担当
3. **documentation-writer**: ドキュメント作成担当

#### Handoffs (引継ぎ)
```
gas-developer → gas-tester → documentation-writer
       ↑            ↓
       └────────────┘
      (テスト失敗時)
```

### SK (Skills) - スキル
**ディレクトリ**: `skills/`

特定のツールや操作を定義します。

#### スキル一覧
1. **gas-deployment**: clasp を使用したデプロイ
2. **sheets-operations**: Google Sheets 操作
3. **drive-operations**: Google Drive 操作
4. **gmail-operations**: Gmail 操作
5. **gas-testing**: テスト実行とアサーション

### SP (System Prompt) - システムプロンプト
**場所**: 各 `.md` ファイルの YAML frontmatter

各エージェントとスキルの基本設定を定義します。

```yaml
---
name: agent-name
model: gpt-4o
temperature: 0.7
description: エージェントの説明
---
```

## 使用方法

### 1. 新機能の実装
```
1. gas-developer が機能を実装
2. gas-tester がテストを作成・実行
3. documentation-writer がドキュメントを作成
```

### 2. バグ修正
```
1. gas-tester がバグを検証
2. gas-developer が修正
3. gas-tester が再テスト
4. documentation-writer が変更を文書化
```

### 3. スキルの使用
エージェントは必要に応じて skills/ 内のスキルを参照し、定義されたパターンに従って実装します。

## カスタマイズ

### 新しいエージェントの追加
1. `agents/` に新しい `.agent.md` ファイルを作成
2. YAML frontmatter でエージェントを定義
3. handoffs セクションで他のエージェントとの連携を定義

### 新しいスキルの追加
1. `skills/` に新しい `.md` ファイルを作成
2. YAML frontmatter でスキルを定義
3. 機能、パラメータ、使用例を記述

### ルールの変更
`copilot-instructions.md` を編集してコーディング規約や思考プロセスを調整します。

## ベストプラクティス

1. **明確な責任分離**: 各エージェントは明確な責任範囲を持つ
2. **スキルの再利用**: 共通の操作はスキルとして定義
3. **適切な handoffs**: エージェント間の引継ぎを明示的に定義
4. **ドキュメント重視**: すべての変更はドキュメント化

## 参考資料

- [GitHub Copilot ドキュメント](https://docs.github.com/ja/copilot)
- [Google Apps Script ドキュメント](https://developers.google.com/apps-script)
- [clasp ドキュメント](https://github.com/google/clasp)
