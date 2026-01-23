---
skill: drive-operations
category: google-workspace
description: Google Drive のファイル・フォルダ操作
---

# Drive Operations Skill

## 概要
Google Drive のファイルやフォルダの作成、移動、削除、権限管理を行うスキル。

## 機能

### ファイル操作
```javascript
/**
 * ファイルを作成
 * @param {string} name - ファイル名
 * @param {string} content - ファイル内容
 * @param {string} mimeType - MIMEタイプ
 * @return {File} 作成されたファイル
 */
function createFile(name, content, mimeType) {
  const blob = Utilities.newBlob(content, mimeType, name);
  return DriveApp.createFile(blob);
}

/**
 * ファイルを検索
 * @param {string} query - 検索クエリ
 * @return {Array<File>} 検索結果
 */
function searchFiles(query) {
  const files = DriveApp.searchFiles(query);
  const results = [];
  while (files.hasNext()) {
    results.push(files.next());
  }
  return results;
}
```

### フォルダ操作
```javascript
/**
 * フォルダを作成
 * @param {string} name - フォルダ名
 * @param {string} parentId - 親フォルダID（オプション）
 * @return {Folder} 作成されたフォルダ
 */
function createFolder(name, parentId) {
  if (parentId) {
    const parent = DriveApp.getFolderById(parentId);
    return parent.createFolder(name);
  }
  return DriveApp.createFolder(name);
}

/**
 * ファイルをフォルダに移動
 * @param {string} fileId - ファイルID
 * @param {string} folderId - 移動先フォルダID
 */
function moveFileToFolder(fileId, folderId) {
  const file = DriveApp.getFileById(fileId);
  const folder = DriveApp.getFolderById(folderId);
  
  // 現在の親フォルダから削除
  const parents = file.getParents();
  while (parents.hasNext()) {
    file.removeFrom(parents.next());
  }
  
  // 新しいフォルダに追加
  folder.addFile(file);
}
```

### 権限管理
```javascript
/**
 * ファイルの共有設定
 * @param {string} fileId - ファイルID
 * @param {string} email - 共有相手のメールアドレス
 * @param {string} permission - 権限レベル ('VIEW', 'EDIT', 'COMMENT')
 */
function shareFile(fileId, email, permission) {
  const file = DriveApp.getFileById(fileId);
  
  switch (permission) {
    case 'VIEW':
      file.addViewer(email);
      break;
    case 'EDIT':
      file.addEditor(email);
      break;
    case 'COMMENT':
      file.addCommenter(email);
      break;
    default:
      throw new Error('無効な権限レベル: ' + permission);
  }
}
```

## パラメータ
- `fileId/folderId`: Drive アイテムの一意のID
- `name`: ファイル/フォルダ名
- `query`: Drive API 検索クエリ
- `permission`: 権限レベル (VIEW, EDIT, COMMENT)

## 検索クエリ例
```javascript
// ファイル名で検索
"title = 'myfile.txt'"

// MIMEタイプで検索
"mimeType = 'application/vnd.google-apps.spreadsheet'"

// フォルダ内を検索
"'folder_id' in parents"

// 更新日で検索
"modifiedDate > '2026-01-01'"
```

## エラーハンドリング
```javascript
try {
  const file = DriveApp.getFileById(fileId);
} catch (error) {
  if (error.message.includes('not found')) {
    Logger.log('ファイルが見つかりません');
  } else {
    Logger.log('エラー: ' + error.message);
  }
}
```

## ベストプラクティス
- ファイルIDを保存して直接アクセス
- 検索は必要最小限に
- 大量のファイル操作はバッチ処理
- 権限変更は慎重に

## 関連スキル
- sheets-operations
- gmail-operations
