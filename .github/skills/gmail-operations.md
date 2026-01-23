---
skill: gmail-operations
category: google-workspace
description: Gmail のメール送受信・管理操作
---

# Gmail Operations Skill

## 概要
Gmail を使用したメール送信、検索、ラベル管理などの操作を行うスキル。

## 機能

### メール送信
```javascript
/**
 * シンプルなメール送信
 * @param {string} to - 宛先メールアドレス
 * @param {string} subject - 件名
 * @param {string} body - 本文
 */
function sendSimpleEmail(to, subject, body) {
  GmailApp.sendEmail(to, subject, body);
}

/**
 * 高度なメール送信
 * @param {string} to - 宛先
 * @param {string} subject - 件名
 * @param {string} body - 本文
 * @param {Object} options - オプション設定
 */
function sendAdvancedEmail(to, subject, body, options) {
  const defaultOptions = {
    cc: '',
    bcc: '',
    htmlBody: '',
    attachments: [],
    name: '',
    replyTo: ''
  };
  
  const finalOptions = Object.assign(defaultOptions, options);
  GmailApp.sendEmail(to, subject, body, finalOptions);
}
```

### メール検索
```javascript
/**
 * メールスレッドを検索
 * @param {string} query - 検索クエリ
 * @param {number} maxResults - 最大取得数
 * @return {Array<GmailThread>} スレッド配列
 */
function searchThreads(query, maxResults = 10) {
  return GmailApp.search(query, 0, maxResults);
}

/**
 * 未読メールを取得
 * @param {number} maxResults - 最大取得数
 * @return {Array<GmailThread>} 未読スレッド配列
 */
function getUnreadThreads(maxResults = 50) {
  return GmailApp.getInboxThreads(0, maxResults)
    .filter(thread => thread.isUnread());
}
```

### ラベル管理
```javascript
/**
 * ラベルを作成または取得
 * @param {string} labelName - ラベル名
 * @return {GmailLabel} ラベル
 */
function getOrCreateLabel(labelName) {
  let label = GmailApp.getUserLabelByName(labelName);
  if (!label) {
    label = GmailApp.createLabel(labelName);
  }
  return label;
}

/**
 * スレッドにラベルを適用
 * @param {GmailThread} thread - スレッド
 * @param {string} labelName - ラベル名
 */
function applyLabel(thread, labelName) {
  const label = getOrCreateLabel(labelName);
  thread.addLabel(label);
}
```

### 添付ファイル処理
```javascript
/**
 * スレッドから添付ファイルを抽出
 * @param {GmailThread} thread - スレッド
 * @return {Array<Blob>} 添付ファイル配列
 */
function extractAttachments(thread) {
  const attachments = [];
  const messages = thread.getMessages();
  
  messages.forEach(message => {
    const msgAttachments = message.getAttachments();
    attachments.push(...msgAttachments);
  });
  
  return attachments;
}

/**
 * 添付ファイルをDriveに保存
 * @param {GmailThread} thread - スレッド
 * @param {string} folderId - 保存先フォルダID
 * @return {Array<File>} 保存されたファイル配列
 */
function saveAttachmentsToDrive(thread, folderId) {
  const folder = DriveApp.getFolderById(folderId);
  const attachments = extractAttachments(thread);
  
  return attachments.map(attachment => {
    return folder.createFile(attachment);
  });
}
```

## 検索クエリ例
```javascript
// 送信者で検索
"from:example@gmail.com"

// 件名で検索
"subject:重要"

// 日付範囲で検索
"after:2026/01/01 before:2026/01/31"

// ラベルで検索
"label:important"

// 添付ファイルありで検索
"has:attachment"

// 複合検索
"from:example@gmail.com has:attachment after:2026/01/01"
```

## パラメータ
- `to`: メールアドレス（カンマ区切りで複数指定可）
- `subject`: メール件名
- `body`: プレーンテキスト本文
- `options.htmlBody`: HTML形式の本文
- `options.attachments`: 添付ファイル（Blob配列）

## エラーハンドリング
```javascript
try {
  GmailApp.sendEmail(to, subject, body);
} catch (error) {
  Logger.log('メール送信エラー: ' + error.message);
  // 日次送信制限に達した場合など
  if (error.message.includes('quota')) {
    Logger.log('送信制限に達しました');
  }
}
```

## 制限事項
- 1日の送信制限: 約100通（Googleアカウント）、1500通（Google Workspace）
- 添付ファイルサイズ: 最大25MB
- 受信者数: 最大500人/メール

## ベストプラクティス
- バッチ処理で複数メールを処理
- 送信制限を考慮したエラーハンドリング
- HTMLメールは `htmlBody` オプションを使用
- 添付ファイルは適切なサイズに制限

## 関連スキル
- drive-operations
- calendar-operations
