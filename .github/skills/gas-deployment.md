---
skill: gas-deployment
category: deployment
description: Google Apps Script のデプロイメント操作
---

# GAS Deployment Skill

## 概要
Google Apps Script プロジェクトのデプロイメントを管理するスキル。

## 機能

### clasp を使用したデプロイ
```bash
# ログイン
clasp login

# プロジェクト作成
clasp create --type standalone --title "Project Name"

# プッシュ
clasp push

# デプロイ
clasp deploy --description "Version description"
```

### バージョン管理
```bash
# バージョン一覧
clasp versions

# 特定バージョンをデプロイ
clasp deploy --versionNumber <version>

# デプロイ一覧
clasp deployments
```

## 前提条件
- Node.js がインストールされていること
- clasp がグローバルインストールされていること (`npm install -g @google/clasp`)
- Google アカウントで認証済みであること

## 出力
- デプロイメントID
- デプロイメントURL
- バージョン情報

## エラーハンドリング
- 認証エラー: `clasp login` を再実行
- プッシュエラー: `.claspignore` を確認
- デプロイエラー: Apps Script API が有効か確認

## 関連スキル
- version-control
- ci-cd-integration
